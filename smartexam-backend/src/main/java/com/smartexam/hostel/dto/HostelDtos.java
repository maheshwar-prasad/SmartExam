package com.smartexam.hostel.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;

public final class HostelDtos {
    private HostelDtos() {
    }

    public record HostelRequest(@NotBlank String name, @NotBlank String hostelCode, String hostelType, String gender,
                                String address, String contactNumber, String wardenName, String wardenContact,
                                String status, String notes) {
    }

    public record BuildingRequest(@NotNull Long hostelId, @NotBlank String buildingName, String buildingCode,
                                  Integer floorCount, String description, String status) {
    }

    public record RoomRequest(@NotNull Long hostelId, @NotNull Long buildingId, @NotBlank String roomNumber,
                              Integer floorNumber, String roomType, @NotNull @Min(1) Integer capacity,
                              @NotNull @DecimalMin("0.00") BigDecimal monthlyFee, String status, String amenities) {
    }

    public record BedRequest(@NotNull Long hostelId, @NotNull Long buildingId, @NotNull Long roomId,
                             @NotBlank String bedNumber, String status) {
    }

    public record AllocationRequest(@NotNull Long studentId, @NotNull Long hostelId, @NotNull Long buildingId,
                                    @NotNull Long roomId, @NotNull Long bedId, @NotBlank String academicYear,
                                    @NotNull LocalDate checkInDate, LocalDate expectedCheckOut,
                                    @NotNull @DecimalMin("0.00") BigDecimal monthlyFee, String status, String remarks) {
    }

    public record AttendanceRequest(@NotNull Long allocationId, @NotNull LocalDate attendanceDate,
                                    @NotBlank String status, String remarks) {
    }

    public record FeeRequest(@NotNull Long allocationId, @NotBlank String feeMonth,
                             @NotNull @DecimalMin("0.01") BigDecimal amountDue, LocalDate dueDate) {
    }

    public record PaymentRequest(@NotNull @DecimalMin("0.01") BigDecimal amount, @NotBlank String paymentMode,
                                 String transactionReference, @NotNull LocalDate paidOn) {
    }
}
