
package com.hospital.repository;

import com.hospital.entity.Department;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface DepartmentRepository extends JpaRepository<Department, Integer> {

    // Find department by name (case-insensitive)
    Optional<Department> findByDepartmentNameIgnoreCase(String departmentName);

    // Lock a department record during a transaction
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT d FROM Department d WHERE d.departmentId = :id")
    Optional<Department> lockById(@Param("id") Integer id);
}
