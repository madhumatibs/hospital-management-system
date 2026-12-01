
package com.hospital.service.impl;

import java.time.LocalDate;
import java.util.Objects;

import com.hospital.entity.Room;
import com.hospital.entity.RoomAllocation;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.repository.PatientRepository;
import com.hospital.repository.RoomAllocationRepository;
import com.hospital.repository.RoomRepository;
import com.hospital.service.RoomAllocationService;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class RoomAllocationServiceImpl
        extends AbstractCrudService<RoomAllocation>
        implements RoomAllocationService {

    private final RoomAllocationRepository allocations;
    private final RoomRepository rooms;
    private final PatientRepository patients;

    public RoomAllocationServiceImpl(
            RoomAllocationRepository allocations,
            RoomRepository rooms,
            PatientRepository patients) {

        super(allocations);

        this.allocations = allocations;
        this.rooms = rooms;
        this.patients = patients;
    }

    @Override
    @Transactional
    public RoomAllocation create(RoomAllocation a) {

        if (a == null) {
            throw new IllegalArgumentException(
                    "Room allocation details are required."
            );
        }

        a.setAllocationId(null);

        validateInput(a);

        // Lock the room to prevent simultaneous bed allocation.
        Room room = lockRoom(a.getRoomId());

        // Verify and lock the patient.
        patients.lockById(a.getPatientId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Patient not found: " + a.getPatientId()
                        ));

        if (a.getReleaseDate() != null) {
            throw new IllegalArgumentException(
                    "New allocations must be active. Release them through an update."
            );
        }

        if ("MAINTENANCE".equalsIgnoreCase(room.getRoomStatus())) {
            throw new IllegalArgumentException(
                    "Room is under maintenance and cannot be allocated."
            );
        }

        if (a.getBedNumber() > room.getTotalBeds()) {
            throw new IllegalArgumentException(
                    "Bed number exceeds this room's bed capacity."
            );
        }

        // Check whether the selected bed is already occupied.
        if (allocations.existsByRoomIdAndBedNumberAndReleaseDateIsNull(
                a.getRoomId(), a.getBedNumber())) {

            throw new IllegalArgumentException(
                    "This bed is already occupied."
            );
        }

        // A patient can have only one active room allocation.
        if (allocations.existsByPatientIdAndReleaseDateIsNull(
                a.getPatientId())) {

            throw new IllegalArgumentException(
                    "Patient already has an active room allocation."
            );
        }

        // Check actual occupied-bed count.
        long occupied = allocations
                .countByRoomIdAndReleaseDateIsNull(room.getRoomId());

        if (occupied >= room.getTotalBeds()) {
            throw new IllegalArgumentException(
                    "Room has no available beds."
            );
        }

        if (a.getAdmissionDate() == null) {
            a.setAdmissionDate(LocalDate.now());
        }

        if (a.getAdmissionDate().isAfter(LocalDate.now())) {
            throw new IllegalArgumentException(
                    "Admission date cannot be in the future."
            );
        }

        RoomAllocation saved = allocations.save(a);

        syncAvailableBeds(room);

        return saved;
    }

    @Override
    @Transactional
    public RoomAllocation update(Integer id, RoomAllocation request) {

        if (request == null) {
            throw new IllegalArgumentException(
                    "Room allocation details are required."
            );
        }

        RoomAllocation current = allocations.lockById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Room allocation not found: " + id
                        ));

        // Allocation identity fields cannot be changed.
        if (!Objects.equals(
                    current.getPatientId(), request.getPatientId())
                || !Objects.equals(
                    current.getRoomId(), request.getRoomId())
                || !Objects.equals(
                    current.getBedNumber(), request.getBedNumber())
                || !Objects.equals(
                    current.getAdmissionDate(), request.getAdmissionDate())) {

            throw new IllegalArgumentException(
                    "Allocation identity fields cannot be changed. "
                    + "Only releaseDate may be updated."
            );
        }

        if (current.getReleaseDate() != null
                && !Objects.equals(
                        current.getReleaseDate(),
                        request.getReleaseDate())) {

            throw new IllegalArgumentException(
                    "A released allocation cannot be modified."
            );
        }

        Room room = lockRoom(current.getRoomId());

        if (request.getReleaseDate() != null
                && request.getReleaseDate()
                        .isBefore(current.getAdmissionDate())) {

            throw new IllegalArgumentException(
                    "Release date cannot be before admission date."
            );
        }

        current.setReleaseDate(request.getReleaseDate());

        RoomAllocation saved = allocations.save(current);

        syncAvailableBeds(room);

        return saved;
    }

    @Override
    @Transactional
    public void delete(Integer id) {

        RoomAllocation allocation = allocations.lockById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Room allocation not found: " + id
                        ));

        if (allocation.getReleaseDate() == null) {
            throw new IllegalArgumentException(
                    "Active allocations cannot be deleted. "
                    + "Release the patient first."
            );
        }

        allocations.delete(allocation);
    }

    private void validateInput(RoomAllocation a) {

        if (a.getPatientId() == null || a.getPatientId() <= 0) {
            throw new IllegalArgumentException(
                    "A valid patient ID is required."
            );
        }

        if (a.getRoomId() == null || a.getRoomId() <= 0) {
            throw new IllegalArgumentException(
                    "A valid room ID is required."
            );
        }

        if (a.getBedNumber() == null || a.getBedNumber() <= 0) {
            throw new IllegalArgumentException(
                    "A positive bed number is required."
            );
        }
    }

    private Room lockRoom(Integer id) {

        Room room = rooms.lockById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Room not found: " + id
                        ));

        if (room.getTotalBeds() == null
                || room.getTotalBeds() < 1) {

            throw new IllegalArgumentException(
                    "Room must have a positive total bed capacity."
            );
        }

        return room;
    }

    private void syncAvailableBeds(Room room) {

        long occupied = allocations
                .countByRoomIdAndReleaseDateIsNull(room.getRoomId());

        int availableBeds = (int) Math.max(
                0,
                room.getTotalBeds() - occupied
        );

        room.setAvailableBeds(availableBeds);

        if (!"MAINTENANCE".equalsIgnoreCase(room.getRoomStatus())) {

            room.setRoomStatus(
                    availableBeds == 0 ? "FULL" : "AVAILABLE"
            );
        }

        rooms.save(room);
    }
}
