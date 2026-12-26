
package com.smartexam.attendance.service.impl;

import com.smartexam.attendance.dto.*;
import com.smartexam.attendance.entity.EmployeeAttendance;
import com.smartexam.attendance.enums.EmployeeAttendanceStatus;
import com.smartexam.attendance.mapper.EmployeeAttendanceMapper;
import com.smartexam.attendance.repository.EmployeeAttendanceRepository;
import com.smartexam.attendance.service.EmployeeAttendanceService;
import com.smartexam.common.exception.DuplicateResourceException;
import com.smartexam.common.exception.ResourceNotFoundException;
import com.smartexam.employee.entity.Employee;
import com.smartexam.employee.repository.EmployeeRepository;
import com.smartexam.organization.entity.Organization;
import com.smartexam.organization.repository.OrganizationRepository;
import com.smartexam.security.service.CurrentUserService;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Transactional
public class EmployeeAttendanceServiceImpl
        implements EmployeeAttendanceService {

    private final EmployeeAttendanceRepository attendanceRepository;
    private final EmployeeRepository employeeRepository;
    private final OrganizationRepository organizationRepository;
    private final EmployeeAttendanceMapper attendanceMapper;
    private final CurrentUserService currentUserService;

    // =========================================================
    // TENANT SECURITY HELPERS
    // =========================================================

    private boolean isSuperAdmin() {
        return currentUserService.hasRole("SUPER_ADMIN");
    }

    /**
     * Normal users always use their authenticated organization.
     * Super Admin must provide the organization they want to manage.
     */
    private Long resolveOrganizationId(Long requestedOrganizationId) {

        if (isSuperAdmin()) {

            if (requestedOrganizationId == null) {
                throw new IllegalArgumentException(
                        "Organization ID is required for Super Admin");
            }

            return requestedOrganizationId;
        }

        return currentUserService.getOrganizationId();
    }

    private Organization getOrganization(Long organizationId) {

        return organizationRepository.findById(organizationId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Organization not found: " + organizationId));
    }

    private Employee getEmployeeForOrganization(
            Long employeeId,
            Long organizationId) {

        return employeeRepository
                .findByIdAndOrganization_Id(employeeId, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Employee not found: " + employeeId));
    }

    private EmployeeAttendance getAttendanceForOrganization(
            Long attendanceId,
            Long organizationId) {

        if (isSuperAdmin()) {

            return attendanceRepository.findById(attendanceId)
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Employee attendance not found: " + attendanceId));
        }

        return attendanceRepository
                .findByIdAndOrganization_Id(attendanceId, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Employee attendance not found: " + attendanceId));
    }

    // =========================================================
    // MARK ATTENDANCE
    // =========================================================

    @Override
    public EmployeeAttendanceResponse markAttendance(
            EmployeeAttendanceRequest request) {

        validateRequest(request);

        Long organizationId =
                resolveOrganizationId(request.getOrganizationId());

        Employee employee = getEmployeeForOrganization(
                request.getEmployeeId(),
                organizationId);

        if (!Boolean.TRUE.equals(employee.getActive())) {
            throw new IllegalArgumentException(
                    "Attendance cannot be marked for an inactive employee");
        }

        boolean alreadyExists =
                attendanceRepository
                        .existsByEmployee_IdAndOrganization_IdAndAttendanceDate(
                                employee.getId(),
                                organizationId,
                                request.getAttendanceDate());

        if (alreadyExists) {
            throw new DuplicateResourceException(
                    "Attendance already exists for this employee on ",
                    request.getAttendanceDate().toString());
        }

        Organization organization = getOrganization(organizationId);

        EmployeeAttendance attendance = new EmployeeAttendance();

        attendance.setEmployee(employee);
        attendance.setOrganization(organization);

        applyRequest(attendance, request);

        return attendanceMapper.toResponse(
                attendanceRepository.save(attendance));
    }

    // =========================================================
    // UPDATE ATTENDANCE
    // =========================================================

    @Override
    public EmployeeAttendanceResponse updateAttendance(
            Long attendanceId,
            EmployeeAttendanceRequest request) {

        validateRequest(request);

        Long organizationId =
                resolveOrganizationId(request.getOrganizationId());

        EmployeeAttendance attendance =
                getAttendanceForOrganization(attendanceId, organizationId);

        Employee employee = getEmployeeForOrganization(
                request.getEmployeeId(),
                organizationId);

        if (!Boolean.TRUE.equals(employee.getActive())) {
            throw new IllegalArgumentException(
                    "Attendance cannot be updated for an inactive employee");
        }

        attendanceRepository
                .findByEmployee_IdAndOrganization_IdAndAttendanceDate(
                        employee.getId(),
                        organizationId,
                        request.getAttendanceDate())
                .filter(existing -> !existing.getId().equals(attendanceId))
                .ifPresent(existing -> {
                    throw new DuplicateResourceException(
                            "Attendance already exists for this employee on ",
                            request.getAttendanceDate().toString());
                });

        attendance.setEmployee(employee);

        applyRequest(attendance, request);

        return attendanceMapper.toResponse(
                attendanceRepository.save(attendance));
    }

    // =========================================================
    // GET ATTENDANCE BY ID
    // =========================================================

    @Override
    public EmployeeAttendanceResponse getAttendanceById(
            Long attendanceId) {

        EmployeeAttendance attendance;

        if (isSuperAdmin()) {

            attendance = attendanceRepository.findById(attendanceId)
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Employee attendance not found: " + attendanceId));

        } else {

            Long organizationId = currentUserService.getOrganizationId();

            attendance = getAttendanceForOrganization(
                    attendanceId,
                    organizationId);
        }

        return attendanceMapper.toResponse(attendance);
    }

    // =========================================================
    // DAILY ATTENDANCE
    // =========================================================

    @Override
    public Page<EmployeeAttendanceResponse> getDailyAttendance(
            Long organizationId,
            LocalDate attendanceDate,
            Pageable pageable) {

        Long resolvedOrganizationId =
                resolveOrganizationId(organizationId);

        if (attendanceDate == null) {
            throw new IllegalArgumentException(
                    "Attendance date is required");
        }

        return attendanceRepository
                .findByOrganization_IdAndAttendanceDate(
                        resolvedOrganizationId,
                        attendanceDate,
                        pageable)
                .map(attendanceMapper::toResponse);
    }

    // =========================================================
    // ATTENDANCE BETWEEN DATES
    // =========================================================

    @Override
    public List<EmployeeAttendanceResponse> getAttendanceBetweenDates(
            Long organizationId,
            LocalDate startDate,
            LocalDate endDate) {

        Long resolvedOrganizationId =
                resolveOrganizationId(organizationId);

        validateDateRange(startDate, endDate);

        return attendanceRepository
                .findByOrganization_IdAndAttendanceDateBetween(
                        resolvedOrganizationId,
                        startDate,
                        endDate)
                .stream()
                .map(attendanceMapper::toResponse)
                .toList();
    }

    // =========================================================
    // INDIVIDUAL EMPLOYEE ATTENDANCE
    // =========================================================

    @Override
    public List<EmployeeAttendanceResponse>
    getEmployeeAttendanceBetweenDates(
            Long employeeId,
            LocalDate startDate,
            LocalDate endDate) {

        validateDateRange(startDate, endDate);

        List<EmployeeAttendance> records;

        if (isSuperAdmin()) {

            if (!employeeRepository.existsById(employeeId)) {
                throw new ResourceNotFoundException(
                        "Employee not found: " + employeeId);
            }

            records = attendanceRepository
                    .findByEmployee_IdAndAttendanceDateBetween(
                            employeeId,
                            startDate,
                            endDate);

        } else {

            Long organizationId = currentUserService.getOrganizationId();

            getEmployeeForOrganization(employeeId, organizationId);

            records = attendanceRepository
                    .findByEmployee_IdAndOrganization_IdAndAttendanceDateBetween(
                            employeeId,
                            organizationId,
                            startDate,
                            endDate);
        }

        return records.stream()
                .map(attendanceMapper::toResponse)
                .toList();
    }

    // =========================================================
    // COUNT ATTENDANCE BY STATUS
    // =========================================================

    @Override
    public long countByStatus(
            Long organizationId,
            LocalDate attendanceDate,
            EmployeeAttendanceStatus status) {

        Long resolvedOrganizationId =
                resolveOrganizationId(organizationId);

        if (attendanceDate == null || status == null) {
            throw new IllegalArgumentException(
                    "Attendance date and status are required");
        }

        return attendanceRepository
                .countByOrganization_IdAndAttendanceDateAndStatus(
                        resolvedOrganizationId,
                        attendanceDate,
                        status);
    }

    // =========================================================
    // MONTHLY ATTENDANCE SUMMARY
    // =========================================================

    @Override
    public List<EmployeeMonthlyAttendanceResponse>
    getMonthlyAttendanceSummary(
            Long organizationId,
            LocalDate startDate,
            LocalDate endDate) {

        Long resolvedOrganizationId =
                resolveOrganizationId(organizationId);

        validateDateRange(startDate, endDate);

        List<Object[]> rows =
                attendanceRepository.getMonthlyAttendanceCounts(
                        resolvedOrganizationId,
                        startDate,
                        endDate);

        Map<Long, long[]> countsByEmployee = new LinkedHashMap<>();

        for (Object[] row : rows) {

            Long employeeId = (Long) row[0];

            EmployeeAttendanceStatus status =
                    (EmployeeAttendanceStatus) row[1];

            long count = ((Number) row[2]).longValue();

            long[] counts = countsByEmployee.computeIfAbsent(
                    employeeId,
                    key -> new long[6]);

            switch (status) {
                case PRESENT -> counts[0] += count;
                case ABSENT -> counts[1] += count;
                case HALF_DAY -> counts[2] += count;
                case ON_LEAVE -> counts[3] += count;
                case HOLIDAY -> counts[4] += count;
                case WEEKLY_OFF -> counts[5] += count;
            }
        }

        List<EmployeeMonthlyAttendanceResponse> result =
                new ArrayList<>();

        for (Map.Entry<Long, long[]> entry :
                countsByEmployee.entrySet()) {

            Long employeeId = entry.getKey();

            long[] counts = entry.getValue();

            Employee employee = getEmployeeForOrganization(
                    employeeId,
                    resolvedOrganizationId);

            long recordedDays = Arrays.stream(counts).sum();

            // Half-day counts as half a present day.
            double attendancePercentage = recordedDays == 0
                    ? 0.0
                    : ((counts[0] + counts[2] * 0.5)
                    / recordedDays) * 100.0;

            result.add(
                    EmployeeMonthlyAttendanceResponse.builder()
                            .employeeId(employeeId)
                            .employeeCode(employee.getEmployeeCode())
                            .employeeName(
                                    employee.getFirstName() + " "
                                            + employee.getLastName())
                            .presentDays(counts[0])
                            .absentDays(counts[1])
                            .halfDays(counts[2])
                            .leaveDays(counts[3])
                            .holidays(counts[4])
                            .weeklyOffs(counts[5])
                            .totalRecordedDays(recordedDays)
                            .attendancePercentage(
                                    Math.round(
                                            attendancePercentage * 100.0)
                                            / 100.0)
                            .build());
        }

        return result;
    }

    // =========================================================
    // CHECK IN
    // =========================================================

    @Override
    public EmployeeAttendanceResponse checkIn(
            Long employeeId,
            Long organizationId,
            LocalDate attendanceDate,
            LocalTime checkInTime) {

        if (attendanceDate == null || checkInTime == null) {
            throw new IllegalArgumentException(
                    "Attendance date and check-in time are required");
        }

        Long resolvedOrganizationId =
                resolveOrganizationId(organizationId);

        Employee employee = getEmployeeForOrganization(
                employeeId,
                resolvedOrganizationId);

        if (!Boolean.TRUE.equals(employee.getActive())) {
            throw new IllegalArgumentException(
                    "Attendance cannot be marked for an inactive employee");
        }

        EmployeeAttendance attendance =
                attendanceRepository
                        .findByEmployee_IdAndOrganization_IdAndAttendanceDate(
                                employeeId,
                                resolvedOrganizationId,
                                attendanceDate)
                        .orElse(null);

        if (attendance != null
                && attendance.getCheckInTime() != null) {

            throw new DuplicateResourceException(
                    "Employee has already checked in for this date",
                    employee.getEmployeeCode());
        }

        if (attendance == null) {

            Organization organization =
                    getOrganization(resolvedOrganizationId);

            attendance = new EmployeeAttendance();

            attendance.setEmployee(employee);
            attendance.setOrganization(organization);
            attendance.setAttendanceDate(attendanceDate);
            attendance.setStatus(EmployeeAttendanceStatus.PRESENT);
        }

        if (attendance.getCheckOutTime() != null
                && attendance.getCheckOutTime().isBefore(checkInTime)) {

            throw new IllegalArgumentException(
                    "Check-in time cannot be later than the existing check-out time");
        }

        attendance.setCheckInTime(checkInTime);

        return attendanceMapper.toResponse(
                attendanceRepository.save(attendance));
    }

    // =========================================================
    // CHECK OUT
    // =========================================================

    @Override
    public EmployeeAttendanceResponse checkOut(
            Long employeeId,
            Long organizationId,
            LocalDate attendanceDate,
            LocalTime checkOutTime) {

        if (attendanceDate == null || checkOutTime == null) {
            throw new IllegalArgumentException(
                    "Attendance date and check-out time are required");
        }

        Long resolvedOrganizationId =
                resolveOrganizationId(organizationId);

        getEmployeeForOrganization(employeeId, resolvedOrganizationId);

        EmployeeAttendance attendance =
                attendanceRepository
                        .findByEmployee_IdAndOrganization_IdAndAttendanceDate(
                                employeeId,
                                resolvedOrganizationId,
                                attendanceDate)
                        .orElseThrow(() -> new ResourceNotFoundException(
                                "Attendance record not found. Check in first."));

        if (attendance.getCheckInTime() == null) {
            throw new IllegalArgumentException(
                    "Employee must check in before checking out");
        }

        if (attendance.getCheckOutTime() != null) {
            throw new DuplicateResourceException(
                    "Employee has already checked out for this date",
                    attendance.getEmployee().getEmployeeCode());
        }

        if (checkOutTime.isBefore(attendance.getCheckInTime())) {
            throw new IllegalArgumentException(
                    "Check-out time cannot be earlier than check-in time");
        }

        attendance.setCheckOutTime(checkOutTime);

        return attendanceMapper.toResponse(
                attendanceRepository.save(attendance));
    }

    // =========================================================
    // ATTENDANCE DASHBOARD
    // =========================================================

    @Override
    public EmployeeAttendanceDashboardResponse getDashboard(
            Long organizationId,
            LocalDate attendanceDate) {

        Long resolvedOrganizationId =
                resolveOrganizationId(organizationId);

        if (attendanceDate == null) {
            throw new IllegalArgumentException(
                    "Attendance date is required");
        }

        if (!organizationRepository.existsById(resolvedOrganizationId)) {
            throw new ResourceNotFoundException(
                    "Organization not found: " + resolvedOrganizationId);
        }

        long totalActive =
                employeeRepository.countByOrganization_IdAndActiveTrue(
                        resolvedOrganizationId);

        long present = countByStatus(
                resolvedOrganizationId,
                attendanceDate,
                EmployeeAttendanceStatus.PRESENT);

        long absent = countByStatus(
                resolvedOrganizationId,
                attendanceDate,
                EmployeeAttendanceStatus.ABSENT);

        long halfDay = countByStatus(
                resolvedOrganizationId,
                attendanceDate,
                EmployeeAttendanceStatus.HALF_DAY);

        long onLeave = countByStatus(
                resolvedOrganizationId,
                attendanceDate,
                EmployeeAttendanceStatus.ON_LEAVE);

        long holidays = countByStatus(
                resolvedOrganizationId,
                attendanceDate,
                EmployeeAttendanceStatus.HOLIDAY);

        long weeklyOff = countByStatus(
                resolvedOrganizationId,
                attendanceDate,
                EmployeeAttendanceStatus.WEEKLY_OFF);

        long recorded = present + absent + halfDay
                + onLeave + holidays + weeklyOff;

        long notMarked = Math.max(0, totalActive - recorded);

        long workingDayRecords = present + absent + halfDay;

        double percentage = workingDayRecords == 0
                ? 0.0
                : ((present + halfDay * 0.5)
                / workingDayRecords) * 100.0;

        return EmployeeAttendanceDashboardResponse.builder()
                .organizationId(resolvedOrganizationId)
                .totalActiveEmployees(totalActive)
                .totalRecordedEmployees(recorded)
                .present(present)
                .absent(absent)
                .halfDay(halfDay)
                .onLeave(onLeave)
                .holidays(holidays)
                .weeklyOff(weeklyOff)
                .notMarked(notMarked)
                .attendancePercentage(
                        Math.round(percentage * 100.0) / 100.0)
                .build();
    }

    // =========================================================
    // BULK ATTENDANCE
    // =========================================================

    @Override
    public BulkEmployeeAttendanceResponse markBulkAttendance(
            BulkEmployeeAttendanceRequest request) {

        if (request.getRecords() == null
                || request.getRecords().isEmpty()) {

            throw new IllegalArgumentException(
                    "At least one attendance record is required");
        }

        if (request.getRecords().size() > 500) {
            throw new IllegalArgumentException(
                    "A maximum of 500 attendance records is allowed per request");
        }

        LocalDate attendanceDate = request.getAttendanceDate();

        if (attendanceDate == null) {
            throw new IllegalArgumentException(
                    "Attendance date is required");
        }

        Long organizationId =
                resolveOrganizationId(request.getOrganizationId());

        Organization organization = getOrganization(organizationId);

        // Validate the complete batch before saving anything.
        Set<Long> employeeIds = new HashSet<>();

        List<Employee> employees = new ArrayList<>();

        for (EmployeeAttendanceRequest record : request.getRecords()) {

            validateRequest(record);

            if (!attendanceDate.equals(record.getAttendanceDate())) {
                throw new IllegalArgumentException(
                        "Every record must use the batch attendance date");
            }

            if (record.getEmployeeId() == null
                    || !employeeIds.add(record.getEmployeeId())) {

                throw new IllegalArgumentException(
                        "Invalid or duplicate employee ID in batch: "
                                + record.getEmployeeId());
            }

            Employee employee = getEmployeeForOrganization(
                    record.getEmployeeId(),
                    organizationId);

            if (!Boolean.TRUE.equals(employee.getActive())) {
                throw new IllegalArgumentException(
                        "Employee " + employee.getId() + " is inactive");
            }

            boolean alreadyExists =
                    attendanceRepository
                            .existsByEmployee_IdAndOrganization_IdAndAttendanceDate(
                                    employee.getId(),
                                    organizationId,
                                    attendanceDate);

            if (alreadyExists) {
                throw new DuplicateResourceException(
                        "Attendance already exists for employee ",
                        employee.getId() + " on " + attendanceDate);
            }

            employees.add(employee);
        }

        // Save only after all records have passed validation.
        List<EmployeeAttendance> entities = new ArrayList<>();

        int index = 0;

        for (EmployeeAttendanceRequest record : request.getRecords()) {

            Employee employee = employees.get(index++);

            EmployeeAttendance attendance = new EmployeeAttendance();

            attendance.setEmployee(employee);
            attendance.setOrganization(organization);

            applyRequest(attendance, record);

            entities.add(attendance);
        }

        List<EmployeeAttendanceResponse> savedRecords =
                attendanceRepository.saveAll(entities)
                        .stream()
                        .map(attendanceMapper::toResponse)
                        .toList();

        return BulkEmployeeAttendanceResponse.builder()
                .totalRequested(request.getRecords().size())
                .totalSaved(savedRecords.size())
                .records(savedRecords)
                .build();
    }

    // =========================================================
    // VALIDATION HELPERS
    // =========================================================

    private void validateRequest(EmployeeAttendanceRequest request) {

        if (request == null) {
            throw new IllegalArgumentException(
                    "Attendance request is required");
        }

        if (request.getEmployeeId() == null) {
            throw new IllegalArgumentException(
                    "Employee ID is required");
        }

        if (request.getAttendanceDate() == null) {
            throw new IllegalArgumentException(
                    "Attendance date is required");
        }

        if (request.getStatus() == null) {
            throw new IllegalArgumentException(
                    "Attendance status is required");
        }

        if (request.getCheckInTime() != null
                && request.getCheckOutTime() != null
                && request.getCheckOutTime()
                .isBefore(request.getCheckInTime())) {

            throw new IllegalArgumentException(
                    "Check-out time cannot be earlier than check-in time");
        }
    }

    private void validateDateRange(
            LocalDate startDate,
            LocalDate endDate) {

        if (startDate == null || endDate == null) {
            throw new IllegalArgumentException(
                    "Start date and end date are required");
        }

        if (startDate.isAfter(endDate)) {
            throw new IllegalArgumentException(
                    "Start date cannot be after end date");
        }
    }

    private void applyRequest(
            EmployeeAttendance attendance,
            EmployeeAttendanceRequest request) {

        attendance.setAttendanceDate(request.getAttendanceDate());
        attendance.setStatus(request.getStatus());
        attendance.setCheckInTime(request.getCheckInTime());
        attendance.setCheckOutTime(request.getCheckOutTime());
        attendance.setRemarks(request.getRemarks());
    }
}
