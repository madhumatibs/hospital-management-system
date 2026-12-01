
package com.hospital.repository;

import com.hospital.entity.Appointment;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, Integer> {

    // Find appointments by doctor
    List<Appointment> findByDoctorId(Integer doctorId);

    // Find appointments by patient
    List<Appointment> findByPatientId(Integer patientId);

    // Find appointments on a particular date
    List<Appointment> findByAppointmentDate(LocalDate date);

    // Count appointments for a patient
    long countByPatientId(Integer patientId);

    // Count appointments for a doctor
    long countByDoctorId(Integer doctorId);

    // Check whether a doctor has another active appointment in the same slot
    @Query("""
            SELECT a FROM Appointment a
            WHERE a.doctorId = :doctorId
            AND a.appointmentDate = :date
            AND a.appointmentTime = :time
            AND LOWER(COALESCE(a.status, '')) NOT IN
                ('cancelled', 'canceled', 'completed')
            AND (:excludeId IS NULL OR a.appointmentId <> :excludeId)
            """)
    List<Appointment> findDoctorSlotConflicts(
            @Param("doctorId") Integer doctorId,
            @Param("date") LocalDate date,
            @Param("time") LocalTime time,
            @Param("excludeId") Integer excludeId
    );

    // Check whether a patient has another active appointment in the same slot
    @Query("""
            SELECT a FROM Appointment a
            WHERE a.patientId = :patientId
            AND a.appointmentDate = :date
            AND a.appointmentTime = :time
            AND LOWER(COALESCE(a.status, '')) NOT IN
                ('cancelled', 'canceled', 'completed')
            AND (:excludeId IS NULL OR a.appointmentId <> :excludeId)
            """)
    List<Appointment> findPatientSlotConflicts(
            @Param("patientId") Integer patientId,
            @Param("date") LocalDate date,
            @Param("time") LocalTime time,
            @Param("excludeId") Integer excludeId
    );
}
