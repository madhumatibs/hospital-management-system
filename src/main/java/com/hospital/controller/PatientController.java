
package com.hospital.controller;

import com.hospital.dto.PatientDTO;
import com.hospital.entity.Patient;
import com.hospital.repository.PatientRepository;
import com.hospital.service.PatientService;

import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/patients")
public class PatientController
        extends AbstractCrudController<Patient, PatientDTO> {

    private final PatientRepository patientRepository;

    public PatientController(
            PatientService service,
            PatientRepository repository) {

        super(service, Patient.class, PatientDTO.class);

        this.patientRepository = repository;
    }

    // Get patients admitted between two dates
    @GetMapping("/reports/admissions")
    public List<PatientDTO> admissions(
            @RequestParam LocalDate start,
            @RequestParam LocalDate end) {

        if (start.isAfter(end)) {
            throw new IllegalArgumentException(
                    "Start date must be on or before end date."
            );
        }

        return patientRepository
                .findByAdmissionDateBetween(start, end)
                .stream()
                .map(this::toDto)
                .toList();
    }

    // Search patients by ailment
    @GetMapping("/reports/ailment")
    public List<PatientDTO> ailment(
            @RequestParam String ailment) {

        if (ailment == null || ailment.isBlank()) {
            throw new IllegalArgumentException(
                    "Ailment is required."
            );
        }

        return patientRepository
                .findByAilmentContainingIgnoreCase(ailment.trim())
                .stream()
                .map(this::toDto)
                .toList();
    }

    // Search patients by assigned doctor
    @GetMapping("/reports/doctor")
    public List<PatientDTO> doctorReport(
            @RequestParam String doctor) {

        if (doctor == null || doctor.isBlank()) {
            throw new IllegalArgumentException(
                    "Doctor name is required."
            );
        }

        return patientRepository
                .findByAssignedDoctorIgnoreCase(doctor.trim())
                .stream()
                .map(this::toDto)
                .toList();
    }

    // Count patients assigned to each doctor
    @GetMapping("/reports/doctor-count")
    public Map<String, Long> doctorCount() {

        return patientRepository.findAll()
                .stream()
                .collect(Collectors.groupingBy(
                        patient -> Optional.ofNullable(
                                patient.getAssignedDoctor()
                        )
                        .filter(name -> !name.isBlank())
                        .orElse("Unassigned"),
                        Collectors.counting()
                ));
    }
}
