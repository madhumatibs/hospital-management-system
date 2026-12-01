
package com.hospital.controller;

import com.hospital.dto.DoctorDTO;
import com.hospital.entity.Doctor;
import com.hospital.repository.DoctorRepository;
import com.hospital.service.DoctorService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/doctors")
public class DoctorController
        extends AbstractCrudController<Doctor, DoctorDTO> {

    private final DoctorRepository doctorRepository;

    public DoctorController(
            DoctorService service,
            DoctorRepository repository) {

        super(service, Doctor.class, DoctorDTO.class);

        this.doctorRepository = repository;
    }

    // Search doctors by specialization
    @GetMapping("/specialization")
    public List<DoctorDTO> specialization(
            @RequestParam String name) {

        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException(
                    "Specialization name is required."
            );
        }

        return doctorRepository
                .findBySpecializationIgnoreCase(name.trim())
                .stream()
                .map(this::toDto)
                .toList();
    }

    // Get doctors by department ID
    @GetMapping("/department/{departmentId}")
    public List<DoctorDTO> byDepartment(
            @PathVariable Integer departmentId) {

        if (departmentId == null || departmentId <= 0) {
            throw new IllegalArgumentException(
                    "A valid department ID is required."
            );
        }

        return doctorRepository
                .findByDepartmentId(departmentId)
                .stream()
                .map(this::toDto)
                .toList();
    }
}
