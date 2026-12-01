
package com.hospital.repository;

import com.hospital.entity.MedicalRecord;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MedicalRecordRepository
        extends JpaRepository<MedicalRecord, Integer> {

    // Find medical records by patient ID
    List<MedicalRecord> findByPatientId(Integer patientId);

    // Find medical records by doctor ID
    List<MedicalRecord> findByDoctorId(Integer doctorId);

    // Count medical records for a patient
    long countByPatientId(Integer patientId);

    // Count medical records created by a doctor
    long countByDoctorId(Integer doctorId);
}
