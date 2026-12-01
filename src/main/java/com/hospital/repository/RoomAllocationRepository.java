
package com.hospital.repository;

import com.hospital.entity.RoomAllocation;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface RoomAllocationRepository
        extends JpaRepository<RoomAllocation, Integer> {

    // Find allocations by patient ID
    List<RoomAllocation> findByPatientId(Integer patientId);

    // Find allocations by room ID
    List<RoomAllocation> findByRoomId(Integer roomId);

    // Count currently occupied beds in a room
    long countByRoomIdAndReleaseDateIsNull(Integer roomId);

    // Count all allocations for a patient
    long countByPatientId(Integer patientId);

    // Count all allocations for a room
    long countByRoomId(Integer roomId);

    // Count active allocations for a patient
    long countByPatientIdAndReleaseDateIsNull(Integer patientId);

    // Check whether a particular bed is already occupied
    boolean existsByRoomIdAndBedNumberAndReleaseDateIsNull(
            Integer roomId,
            Integer bedNumber
    );

    // Check whether a patient already has an active room allocation
    boolean existsByPatientIdAndReleaseDateIsNull(Integer patientId);

    // Lock an allocation record during a transaction
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT a FROM RoomAllocation a WHERE a.allocationId = :id")
    Optional<RoomAllocation> lockById(@Param("id") Integer id);
}
