
package com.hospital.service.impl;

import com.hospital.entity.Room;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.repository.RoomAllocationRepository;
import com.hospital.repository.RoomRepository;
import com.hospital.service.RoomService;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class RoomServiceImpl
        extends AbstractCrudService<Room>
        implements RoomService {

    private final RoomRepository rooms;
    private final RoomAllocationRepository allocations;

    public RoomServiceImpl(
            RoomRepository rooms,
            RoomAllocationRepository allocations) {

        super(rooms);

        this.rooms = rooms;
        this.allocations = allocations;
    }

    @Override
    @Transactional
    public Room create(Room r) {

        r.setRoomId(null);

        normalizeRoomNumber(r);
        validate(r, null);

        r.setAvailableBeds(r.getTotalBeds());

        if ("MAINTENANCE".equalsIgnoreCase(r.getRoomStatus())) {
            r.setRoomStatus("MAINTENANCE");
        } else {
            r.setRoomStatus("AVAILABLE");
        }

        return rooms.save(r);
    }

    @Override
    @Transactional
    public Room update(Integer id, Room r) {

        Room current = rooms.lockById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Room not found: " + id
                        ));

        normalizeRoomNumber(r);
        validate(r, id);

        long occupied = allocations
                .countByRoomIdAndReleaseDateIsNull(id);

        if (r.getTotalBeds() < occupied) {
            throw new IllegalArgumentException(
                    "Total beds cannot be lower than occupied beds."
            );
        }

        r.setRoomId(id);

        int availableBeds = (int) (r.getTotalBeds() - occupied);

        r.setAvailableBeds(availableBeds);

        String requestedStatus = r.getRoomStatus();

        if (requestedStatus == null || requestedStatus.isBlank()) {
            requestedStatus = current.getRoomStatus();
        }

        if ("MAINTENANCE".equalsIgnoreCase(requestedStatus)) {
            r.setRoomStatus("MAINTENANCE");
        } else {
            r.setRoomStatus(
                    availableBeds == 0 ? "FULL" : "AVAILABLE"
            );
        }

        return rooms.save(r);
    }

    @Override
    @Transactional
    public void delete(Integer id) {

        Room room = rooms.lockById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Room not found: " + id
                        ));

        if (allocations.countByRoomId(id) > 0) {
            throw new IllegalArgumentException(
                    "Rooms with allocation history cannot be deleted."
            );
        }

        rooms.delete(room);
    }

    private void normalizeRoomNumber(Room r) {

        if (r.getRoomNumber() != null) {
            r.setRoomNumber(r.getRoomNumber().trim());
        }
    }

    private void validate(Room r, Integer id) {

        if (r.getRoomNumber() == null
                || r.getRoomNumber().isBlank()) {

            throw new IllegalArgumentException(
                    "Room number is required."
            );
        }

        if (r.getTotalBeds() == null || r.getTotalBeds() < 1) {

            throw new IllegalArgumentException(
                    "Total beds must be at least 1."
            );
        }

        String status = r.getRoomStatus();

        if (status != null && !status.isBlank()
                && !status.equalsIgnoreCase("AVAILABLE")
                && !status.equalsIgnoreCase("FULL")
                && !status.equalsIgnoreCase("MAINTENANCE")) {

            throw new IllegalArgumentException(
                    "Room status must be AVAILABLE, FULL, or MAINTENANCE."
            );
        }

        rooms.findByRoomNumberIgnoreCase(r.getRoomNumber())
                .filter(existing ->
                        !existing.getRoomId().equals(id))
                .ifPresent(existing -> {
                    throw new IllegalArgumentException(
                            "Room number already exists."
                    );
                });
    }
}
