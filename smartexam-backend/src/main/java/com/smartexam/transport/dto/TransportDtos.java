package com.smartexam.transport.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

public final class TransportDtos {
    private TransportDtos() {
    }

    public record VehicleRequest(@NotBlank String registrationNumber, @NotBlank String vehicleType,
                                 @NotNull @Min(1) Integer capacity, String makeModel, String status,
                                 LocalDate insuranceExpiry, LocalDate fitnessExpiry, LocalDate permitExpiry,
                                 LocalDate pollutionExpiry, LocalDate lastServiceDate, LocalDate nextServiceDate,
                                 String notes) {
    }

    public record DriverRequest(@NotBlank String driverCode, @NotBlank String fullName, String mobile, String email,
                                @NotBlank String licenseNumber, String licenseType, LocalDate licenseExpiry,
                                LocalDate joiningDate, String emergencyContact, LocalDate policeVerificationExpiry,
                                String status) {
    }

    public record RouteRequest(@NotBlank String routeCode, @NotBlank String name, String startPoint, String endPoint,
                               Integer estimatedMinutes, BigDecimal distanceKm, LocalTime morningDeparture,
                               LocalTime afternoonDeparture, String status, String notes) {
    }

    public record StopRequest(@NotNull Long routeId, @NotBlank String name, String address, BigDecimal latitude,
                              BigDecimal longitude, LocalTime pickupTime, LocalTime dropTime,
                              @NotNull @Min(1) Integer sequenceNo, BigDecimal monthlyFee) {
    }

    public record AssignmentRequest(@NotNull Long studentId, @NotBlank String academicYear, @NotNull Long routeId,
                                    @NotNull Long stopId, Long vehicleId, Boolean pickupRequired, Boolean dropRequired,
                                    @NotNull @DecimalMin("0.00") BigDecimal monthlyFee, @NotNull LocalDate startDate,
                                    LocalDate endDate, String status, String remarks) {
    }

    public record FeeRequest(@NotNull Long assignmentId, @NotBlank String feeMonth,
                             @NotNull @DecimalMin("0.01") BigDecimal amountDue, LocalDate dueDate) {
    }

    public record PaymentRequest(@NotNull @DecimalMin("0.01") BigDecimal amount, @NotBlank String paymentMode,
                                 String transactionReference, @NotNull LocalDate paidOn) {
    }
}
