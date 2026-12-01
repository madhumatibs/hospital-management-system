
package com.hospital.entity;

import java.time.LocalDate;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

@Entity
@Table(name = "room_allocations")
public class RoomAllocation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer allocationId;

    @NotNull(message = "Patient ID is required")
    @Positive(message = "Patient ID must be positive")
    @Column(nullable = false)
    private Integer patientId;

    @NotNull(message = "Room ID is required")
    @Positive(message = "Room ID must be positive")
    @Column(nullable = false)
    private Integer roomId;

    @NotNull(message = "Bed number is required")
    @Positive(message = "Bed number must be positive")
    @Column(nullable = false)
    private Integer bedNumber;

    @NotNull(message = "Admission date is required")
    @Column(nullable = false)
    private LocalDate admissionDate;

    private LocalDate releaseDate;

    // Default Constructor
    public RoomAllocation() {
    }

    // Getters and Setters

    public Integer getAllocationId() {
        return allocationId;
    }

    public void setAllocationId(Integer allocationId) {
        this.allocationId = allocationId;
    }

    public Integer getPatientId() {
        return patientId;
    }

    public void setPatientId(Integer patientId) {
        this.patientId = patientId;
    }

    public Integer getRoomId() {
        return roomId;
    }

    public void setRoomId(Integer roomId) {
        this.roomId = roomId;
    }

    public Integer getBedNumber() {
        return bedNumber;
    }

    public void setBedNumber(Integer bedNumber) {
        this.bedNumber = bedNumber;
    }

    public LocalDate getAdmissionDate() {
        return admissionDate;
    }

    public void setAdmissionDate(LocalDate admissionDate) {
        this.admissionDate = admissionDate;
    }

    public LocalDate getReleaseDate() {
        return releaseDate;
    }

    public void setReleaseDate(LocalDate releaseDate) {
        this.releaseDate = releaseDate;
    }
}
