
package com.hospital.controller;

import com.hospital.dto.AppointmentDTO;
import com.hospital.dto.PatientDTO;
import com.hospital.entity.Appointment;
import com.hospital.entity.Patient;
import com.hospital.repository.AppointmentRepository;
import com.hospital.repository.DepartmentRepository;
import com.hospital.repository.DoctorRepository;
import com.hospital.repository.PatientRepository;
import com.hospital.repository.RoomRepository;

import org.springframework.beans.BeanUtils;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/reports")
public class ReportController {

    private final PatientRepository patients;
    private final DoctorRepository doctors;
    private final DepartmentRepository departments;
    private final AppointmentRepository appointments;
    private final RoomRepository rooms;

    public ReportController(
            PatientRepository patients,
            DoctorRepository doctors,
            DepartmentRepository departments,
            AppointmentRepository appointments,
            RoomRepository rooms) {

        this.patients = patients;
        this.doctors = doctors;
        this.departments = departments;
        this.appointments = appointments;
        this.rooms = rooms;
    }

    @GetMapping("/dashboard")
    public Map<String, Object> dashboard() {

        Map<String, Object> dashboard = new LinkedHashMap<>();

        LocalDate today = LocalDate.now();

        var todayAppointments =
                appointments.findByAppointmentDate(today);

        var recentPatients = patients.findAll()
                .stream()
                .sorted((first, second) ->
                        Optional.ofNullable(second.getAdmissionDate())
                                .orElse(LocalDate.MIN)
                                .compareTo(
                                        Optional.ofNullable(first.getAdmissionDate())
                                                .orElse(LocalDate.MIN)))
                .limit(5)
                .map(this::patientDto)
                .toList();

        int availableBeds = rooms.findAll()
                .stream()
                .mapToInt(room ->
                        Optional.ofNullable(room.getAvailableBeds())
                                .orElse(0))
                .sum();

        dashboard.put("totalPatients", patients.count());
        dashboard.put("totalDoctors", doctors.count());
        dashboard.put("totalDepartments", departments.count());
        dashboard.put("totalAppointments", appointments.count());
        dashboard.put("availableBeds", availableBeds);
        dashboard.put("todayAppointments", todayAppointments.size());
        dashboard.put("recentPatients", recentPatients);
        dashboard.put(
                "todayAppointmentList",
                todayAppointments.stream()
                        .map(this::appointmentDto)
                        .toList()
        );

        return dashboard;
    }

    @GetMapping("/doctor-statistics")
    public Map<String, Long> doctorStats() {

        return patients.findAll()
                .stream()
                .collect(Collectors.groupingBy(
                        patient -> Optional.ofNullable(
                                        patient.getAssignedDoctor())
                                .filter(name -> !name.isBlank())
                                .orElse("Unassigned"),
                        Collectors.counting()
                ));
    }

    @GetMapping("/department-statistics")
    public Map<String, Long> departmentStats() {

        return doctors.findAll()
                .stream()
                .collect(Collectors.groupingBy(
                        doctor -> Optional.ofNullable(
                                        doctor.getDepartmentId())
                                .map(String::valueOf)
                                .orElse("Unassigned"),
                        Collectors.counting()
                ));
    }

    private PatientDTO patientDto(Patient patient) {

        PatientDTO dto = new PatientDTO();

        BeanUtils.copyProperties(patient, dto);

        return dto;
    }

    private AppointmentDTO appointmentDto(Appointment appointment) {

        AppointmentDTO dto = new AppointmentDTO();

        BeanUtils.copyProperties(appointment, dto);

        return dto;
    }
}
