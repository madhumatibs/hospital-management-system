
package com.hospital.repository;

import com.hospital.entity.Doctor;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface DoctorRepository extends JpaRepository<Doctor, Integer> {

    // Find doctors by specialization
    List<Doctor> findBySpecializationIgnoreCase(String specialization);

    // Find doctors by department ID
    List<Doctor> findByDepartmentId(Integer departmentId);

    // Find doctor by email (case-insensitive)
    Optional<Doctor> findByEmailIgnoreCase(String email);

    // Count doctors in a department
    long countByDepartmentId(Integer departmentId);

    // Lock a doctor record during a transaction
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT d FROM Doctor d WHERE d.doctorId = :id")
    Optional<Doctor> lockById(@Param("id") Integer id);
}
