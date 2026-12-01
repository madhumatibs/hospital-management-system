
package com.hospital.controller;

import com.hospital.dto.AppointmentDTO;
import com.hospital.entity.Appointment;
import com.hospital.repository.AppointmentRepository;
import com.hospital.service.AppointmentService;

import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/appointments")
public class AppointmentController
        extends AbstractCrudController<Appointment, AppointmentDTO> {

    private final AppointmentRepository appointmentRepository;

    public AppointmentController(
            AppointmentService service,
            AppointmentRepository repository) {

        super(
                service,
                Appointment.class,
                AppointmentDTO.class
        );

        this.appointmentRepository = repository;
    }

    // Get appointments by doctor ID
    @GetMapping("/doctor/{doctorId}")
    public List<AppointmentDTO> byDoctor(
            @PathVariable Integer doctorId) {

        if (doctorId == null || doctorId <= 0) {
            throw new IllegalArgumentException(
                    "A valid doctor ID is required."
            );
        }

        return appointmentRepository
                .findByDoctorId(doctorId)
                .stream()
                .map(this::toDto)
                .toList();
    }

    // Get appointments by patient ID
    @GetMapping("/patient/{patientId}")
    public List<AppointmentDTO> byPatient(
            @PathVariable Integer patientId) {

        if (patientId == null || patientId <= 0) {
            throw new IllegalArgumentException(
                    "A valid patient ID is required."
            );
        }

        return appointmentRepository
                .findByPatientId(patientId)
                .stream()
                .map(this::toDto)
                .toList();
    }

    // Get appointments by date
    @GetMapping("/date")
    public List<AppointmentDTO> byDate(
            @RequestParam LocalDate date) {

        if (date == null) {
            throw new IllegalArgumentException(
                    "Appointment date is required."
            );
        }

        return appointmentRepository
                .findByAppointmentDate(date)
                .stream()
                .map(this::toDto)
                .toList();
    }
}
