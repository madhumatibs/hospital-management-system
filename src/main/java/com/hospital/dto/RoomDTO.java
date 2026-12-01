
package com.hospital.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;

public class RoomDTO {

    private Integer roomId;

    @NotBlank(message = "Room number is required")
    private String roomNumber;

    private String roomType;

    @NotNull(message = "Total beds is required")
    @Positive(message = "Total beds must be greater than zero")
    private Integer totalBeds;

    @PositiveOrZero(message = "Available beds cannot be negative")
    private Integer availableBeds;

    @Pattern(
        regexp = "(?i)AVAILABLE|FULL|MAINTENANCE",
        message = "Invalid room status"
    )
    private String roomStatus;

    // Default Constructor
    public RoomDTO() {
    }

    // Getters and Setters

    public Integer getRoomId() {
        return roomId;
    }

    public void setRoomId(Integer roomId) {
        this.roomId = roomId;
    }

    public String getRoomNumber() {
        return roomNumber;
    }

    public void setRoomNumber(String roomNumber) {
        this.roomNumber = roomNumber;
    }

    public String getRoomType() {
        return roomType;
    }

    public void setRoomType(String roomType) {
        this.roomType = roomType;
    }

    public Integer getTotalBeds() {
        return totalBeds;
    }

    public void setTotalBeds(Integer totalBeds) {
        this.totalBeds = totalBeds;
    }

    public Integer getAvailableBeds() {
        return availableBeds;
    }

    public void setAvailableBeds(Integer availableBeds) {
        this.availableBeds = availableBeds;
    }

    public String getRoomStatus() {
        return roomStatus;
    }

    public void setRoomStatus(String roomStatus) {
        this.roomStatus = roomStatus;
    }
}
