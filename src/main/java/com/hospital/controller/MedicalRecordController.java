
package com.hospital.controller;

import com.hospital.dto.MedicalRecordDTO;
import com.hospital.entity.MedicalRecord;
import com.hospital.repository.MedicalRecordRepository;
import com.hospital.service.MedicalRecordService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/medical-records")
public class MedicalRecordController
        extends AbstractCrudController<MedicalRecord, MedicalRecordDTO> {

    private final MedicalRecordRepository recordRepository;

    public MedicalRecordController(
            MedicalRecordService service,
            MedicalRecordRepository repository) {

        super(
                service,
                MedicalRecord.class,
                MedicalRecordDTO.class
        );

        this.recordRepository = repository;
    }

    // Get medical records by patient ID
    @GetMapping("/patient/{patientId}")
    public List<MedicalRecordDTO> byPatient(
            @PathVariable Integer patientId) {

        if (patientId == null || patientId <= 0) {
            throw new IllegalArgumentException(
                    "A valid patient ID is required."
            );
        }

        return recordRepository
                .findByPatientId(patientId)
                .stream()
                .map(this::toDto)
                .toList();
    }

    // Get medical records by doctor ID
    @GetMapping("/doctor/{doctorId}")
    public List<MedicalRecordDTO> byDoctor(
            @PathVariable Integer doctorId) {

        if (doctorId == null || doctorId <= 0) {
            throw new IllegalArgumentException(
                    "A valid doctor ID is required."
            );
        }

        return recordRepository
                .findByDoctorId(doctorId)
                .stream()
                .map(this::toDto)
                .toList();
    }
}
