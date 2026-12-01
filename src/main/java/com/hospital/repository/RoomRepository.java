
package com.hospital.repository;

import com.hospital.entity.Room;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface RoomRepository extends JpaRepository<Room, Integer> {

    // Find rooms with available beds greater than the given count
    List<Room> findByAvailableBedsGreaterThan(Integer count);

    // Lock a room record during a transaction
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT r FROM Room r WHERE r.roomId = :id")
    Optional<Room> lockById(@Param("id") Integer id);

    // Find room by room number (case-insensitive)
    Optional<Room> findByRoomNumberIgnoreCase(String roomNumber);
}
