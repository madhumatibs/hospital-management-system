
package com.hospital.repository;

import com.hospital.entity.Patient;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface PatientRepository extends JpaRepository<Patient, Integer> {

    // Find patients admitted between two dates
    List<Patient> findByAdmissionDateBetween(
            LocalDate startDate,
            LocalDate endDate
    );

    // Search patients by ailment (case-insensitive)
    List<Patient> findByAilmentContainingIgnoreCase(String ailment);

    // Find patients by assigned doctor (case-insensitive)
    List<Patient> findByAssignedDoctorIgnoreCase(String doctorName);

    // Lock a patient record during a transaction
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM Patient p WHERE p.patientId = :id")
    Optional<Patient> lockById(@Param("id") Integer id);
}
