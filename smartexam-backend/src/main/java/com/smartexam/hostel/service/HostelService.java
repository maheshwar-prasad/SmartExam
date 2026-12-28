package com.smartexam.hostel.service;

import com.smartexam.hostel.dto.HostelDtos.*;
import com.smartexam.hostel.entity.*;
import com.smartexam.hostel.repository.*;
import com.smartexam.organization.entity.Organization;
import com.smartexam.organization.repository.OrganizationRepository;
import com.smartexam.security.service.CurrentUserService;
import com.smartexam.student.repository.StudentRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@Service
@Slf4j
@RequiredArgsConstructor
@Transactional
public class HostelService {
    private final CurrentUserService currentUser;
    private final OrganizationRepository organizations;
    private final StudentRepository students;
    private final HostelRepository hostels;
    private final HostelBuildingRepository buildings;
    private final HostelRoomRepository rooms;
    private final HostelBedRepository beds;
    private final HostelAllocationRepository allocations;
    private final HostelAttendanceRepository attendance;
    private final HostelFeeRepository fees;
    private final HostelFeePaymentRepository feePayments;

    private Long orgId() {
        return currentUser.getOrganizationId();
    }

    private Organization org() {
        return organizations.findById(orgId()).orElseThrow(() -> new EntityNotFoundException("Organization not found"));
    }

    private <T> T get(Optional<T> value, String message) {
        return value.orElseThrow(() -> new EntityNotFoundException(message));
    }

    private String status(String value) {
        return value == null || value.isBlank() ? "ACTIVE" : value.toUpperCase(Locale.ROOT);
    }

    private void validateStudent(Long studentId) {
        var student = get(students.findByIdAndActiveTrue(studentId), "Active student not found");
        log.info("Hostel allocation - Logged-in Organization ID: {}", orgId());
        log.info("Hostel allocation - Student ID: {}", student.getId());
        if (student.getOrganization() == null || !Objects.equals(student.getOrganization().getId(), orgId()))
            throw new EntityNotFoundException("Student does not belong to your organization");
    }

    public List<Hostel> hostels() {
        return hostels.findAllByOrganization_IdOrderByIdDesc(orgId());
    }

    public Hostel saveHostel(Long id, HostelRequest r) {
        Hostel x = id == null ? new Hostel() : get(hostels.findByIdAndOrganization_Id(id, orgId()), "Hostel not found");
        x.setOrganization(org());
        x.setName(r.name().trim());
        x.setHostelCode(r.hostelCode().trim().toUpperCase());
        x.setHostelType(r.hostelType());
        x.setGender(r.gender());
        x.setAddress(r.address());
        x.setContactNumber(r.contactNumber());
        x.setWardenName(r.wardenName());
        x.setWardenContact(r.wardenContact());
        x.setStatus(status(r.status()));
        x.setNotes(r.notes());
        return hostels.save(x);
    }

    public void deleteHostel(Long id) {
        Hostel x = get(hostels.findByIdAndOrganization_Id(id, orgId()), "Hostel not found");
        x.setStatus("INACTIVE");
        hostels.save(x);
    }

    public List<HostelBuilding> buildings() {
        return buildings.findAllByOrganization_IdOrderByIdDesc(orgId());
    }

    public HostelBuilding saveBuilding(Long id, BuildingRequest r) {
        Hostel h = get(hostels.findByIdAndOrganization_Id(r.hostelId(), orgId()), "Hostel not found");
        HostelBuilding x = id == null ? new HostelBuilding() : get(buildings.findByIdAndOrganization_Id(id, orgId()), "Building not found");
        x.setOrganization(org());
        x.setHostel(h);
        x.setBuildingName(r.buildingName());
        x.setBuildingCode(r.buildingCode());
        x.setFloorCount(r.floorCount());
        x.setDescription(r.description());
        x.setStatus(status(r.status()));
        return buildings.save(x);
    }

    public void deleteBuilding(Long id) {
        HostelBuilding x = get(buildings.findByIdAndOrganization_Id(id, orgId()), "Building not found");
        x.setStatus("INACTIVE");
        buildings.save(x);
    }

    public List<HostelRoom> rooms() {
        return rooms.findAllByOrganization_IdOrderByIdDesc(orgId());
    }

    public HostelRoom saveRoom(Long id, RoomRequest r) {
        Hostel h = get(hostels.findByIdAndOrganization_Id(r.hostelId(), orgId()), "Hostel not found");
        HostelBuilding b = get(buildings.findByIdAndOrganization_Id(r.buildingId(), orgId()), "Building not found");
        if (!Objects.equals(b.getHostel().getId(), h.getId()))
            throw new IllegalArgumentException("Building does not belong to selected hostel");
        HostelRoom x = id == null ? new HostelRoom() : get(rooms.findByIdAndOrganization_Id(id, orgId()), "Room not found");
        x.setOrganization(org());
        x.setHostel(h);
        x.setBuilding(b);
        x.setRoomNumber(r.roomNumber());
        x.setFloorNumber(r.floorNumber());
        x.setRoomType(r.roomType());
        x.setCapacity(r.capacity());
        x.setMonthlyFee(r.monthlyFee());
        x.setStatus(status(r.status()));
        x.setAmenities(r.amenities());
        return rooms.save(x);
    }

    public void deleteRoom(Long id) {
        HostelRoom x = get(rooms.findByIdAndOrganization_Id(id, orgId()), "Room not found");
        x.setStatus("INACTIVE");
        rooms.save(x);
    }

    public List<HostelBed> beds() {
        return beds.findAllByOrganization_IdOrderByIdDesc(orgId());
    }

    public HostelBed saveBed(Long id, BedRequest r) {
        Hostel h = get(hostels.findByIdAndOrganization_Id(r.hostelId(), orgId()), "Hostel not found");
        HostelBuilding b = get(buildings.findByIdAndOrganization_Id(r.buildingId(), orgId()), "Building not found");
        HostelRoom room = get(rooms.findByIdAndOrganization_Id(r.roomId(), orgId()), "Room not found");
        if (!Objects.equals(room.getHostel().getId(), h.getId()) || !Objects.equals(room.getBuilding().getId(), b.getId()))
            throw new IllegalArgumentException("Room, building and hostel relationship is invalid");
        HostelBed x = id == null ? new HostelBed() : get(beds.findByIdAndOrganization_Id(id, orgId()), "Bed not found");
        x.setOrganization(org());
        x.setHostel(h);
        x.setBuilding(b);
        x.setRoom(room);
        x.setBedNumber(r.bedNumber());
        x.setStatus(r.status() == null || r.status().isBlank() ? "AVAILABLE" : r.status().toUpperCase(Locale.ROOT));
        return beds.save(x);
    }

    public void deleteBed(Long id) {
        HostelBed x = get(beds.findByIdAndOrganization_Id(id, orgId()), "Bed not found");
        if ("OCCUPIED".equals(x.getStatus()))
            throw new IllegalStateException("An occupied bed cannot be deactivated");
        x.setStatus("INACTIVE");
        beds.save(x);
    }

    public List<HostelAllocation> allocations() {
        return allocations.findAllByOrganization_IdOrderByIdDesc(orgId());
    }

    public HostelAllocation allocate(AllocationRequest r) {
        validateStudent(r.studentId());
        Hostel h = get(hostels.findByIdAndOrganization_Id(r.hostelId(), orgId()), "Hostel not found");
        HostelBuilding b = get(buildings.findByIdAndOrganization_Id(r.buildingId(), orgId()), "Building not found");
        HostelRoom room = get(rooms.findByIdAndOrganization_Id(r.roomId(), orgId()), "Room not found");
        if (!Objects.equals(b.getHostel().getId(), h.getId()) || !Objects.equals(room.getHostel().getId(), h.getId()) || !Objects.equals(room.getBuilding().getId(), b.getId()))
            throw new IllegalArgumentException("Hostel, building and room relationship is invalid");
        HostelBed bed = get(beds.lockByIdAndOrganization(r.bedId(), orgId()), "Bed not found");
        if (!Objects.equals(bed.getRoom().getId(), room.getId()))
            throw new IllegalArgumentException("Bed does not belong to selected room");
        if (!"AVAILABLE".equalsIgnoreCase(bed.getStatus()))
            throw new IllegalStateException("Selected bed is not available");
        boolean already = allocations.findAllByOrganization_IdOrderByIdDesc(orgId()).stream().anyMatch(a -> a.getStudentId().equals(r.studentId()) && "ACTIVE".equals(a.getStatus()));
        if (already)
            throw new IllegalStateException("Student already has an active hostel allocation");
        HostelAllocation a = new HostelAllocation();
        a.setOrganization(org());
        a.setStudentId(r.studentId());
        a.setHostel(h);
        a.setBuilding(b);
        a.setRoom(room);
        a.setBed(bed);
        a.setAcademicYear(r.academicYear());
        a.setCheckInDate(r.checkInDate());
        a.setExpectedCheckOut(r.expectedCheckOut());
        a.setMonthlyFee(r.monthlyFee());
        a.setStatus("ACTIVE");
        a.setRemarks(r.remarks());
        allocations.save(a);
        bed.setStatus("OCCUPIED");
        beds.save(bed);
        return a;
    }

    public HostelAllocation checkout(Long id) {
        HostelAllocation a = get(allocations.findByIdAndOrganization_Id(id, orgId()), "Allocation not found");
        if (!"ACTIVE".equals(a.getStatus()))
            throw new IllegalStateException("Only active allocations can be checked out");
        a.setStatus("CHECKED_OUT");
        a.setActualCheckOut(java.time.LocalDate.now());
        HostelBed bed = a.getBed();
        bed.setStatus("AVAILABLE");
        beds.save(bed);
        return allocations.save(a);
    }

    public List<HostelAttendance> attendance() {
        return attendance.findAllByOrganization_IdOrderByIdDesc(orgId());
    }

    public HostelAttendance markAttendance(AttendanceRequest r) {
        HostelAllocation a = get(allocations.findByIdAndOrganization_Id(r.allocationId(), orgId()), "Allocation not found");
        if (!"ACTIVE".equals(a.getStatus()))
            throw new IllegalStateException("Attendance can only be marked for active hostel allocations");
        HostelAttendance x = attendance.findAllByOrganization_IdOrderByIdDesc(orgId()).stream().filter(v -> v.getAllocation().getId().equals(a.getId()) && v.getAttendanceDate().equals(r.attendanceDate())).findFirst().orElseGet(HostelAttendance::new);
        x.setOrganization(org());
        x.setAllocation(a);
        x.setStudentId(a.getStudentId());
        x.setAttendanceDate(r.attendanceDate());
        x.setStatus(r.status().toUpperCase(Locale.ROOT));
        x.setMarkedAt(LocalDateTime.now());
        x.setMarkedBy(currentUser.getUserId());
        x.setRemarks(r.remarks());
        return attendance.save(x);
    }

    public List<HostelFee> fees() {
        return fees.findAllByOrganization_IdOrderByIdDesc(orgId());
    }

    public HostelFee createFee(FeeRequest r) {
        HostelAllocation a = get(allocations.findByIdAndOrganization_Id(r.allocationId(), orgId()), "Allocation not found");
        HostelFee f = new HostelFee();
        f.setOrganization(org());
        f.setAllocation(a);
        f.setStudentId(a.getStudentId());
        f.setFeeMonth(r.feeMonth());
        f.setAmountDue(r.amountDue());
        f.setAmountPaid(BigDecimal.ZERO);
        f.setDueDate(r.dueDate());
        f.setStatus("UNPAID");
        return fees.save(f);
    }

    public HostelFee payFee(Long id, PaymentRequest r) {
        HostelFee f = get(
                fees.findByIdAndOrganization_IdForUpdate(id, orgId()),
                "Hostel fee not found"
        );

        BigDecimal amount = r.amount();
        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Payment amount must be greater than zero");
        }

        BigDecimal outstanding = f.getAmountDue().subtract(f.getAmountPaid());
        if (amount.compareTo(outstanding) > 0) {
            throw new IllegalArgumentException("Payment exceeds outstanding balance");
        }

        String paymentMode = r.paymentMode().trim().toUpperCase(Locale.ROOT);
        if (!Set.of("CASH", "UPI", "BANK", "CARD").contains(paymentMode)) {
            throw new IllegalArgumentException("Invalid payment mode");
        }

        HostelFeePayment payment = new HostelFeePayment();
        payment.setOrganization(org());
        payment.setHostelFee(f);
        payment.setAmount(amount);
        payment.setPaymentMode(paymentMode);
        payment.setTransactionReference(r.transactionReference());
        payment.setPaidOn(r.paidOn());
        feePayments.save(payment);

        BigDecimal totalPaid = f.getAmountPaid().add(amount);
        f.setAmountPaid(totalPaid);
        f.setPaidOn(r.paidOn());
        f.setPaymentMode(paymentMode);
        f.setTransactionReference(r.transactionReference());
        f.setStatus(totalPaid.compareTo(f.getAmountDue()) == 0 ? "PAID" : "PARTIAL");

        return fees.save(f);
    }

    public List<HostelFeePayment> feePaymentHistory(Long feeId) {
        get(fees.findByIdAndOrganization_Id(feeId, orgId()), "Hostel fee not found");
        return feePayments.findAllByHostelFee_IdAndOrganization_IdOrderByPaidOnDescIdDesc(
                feeId, orgId()
        );
    }

    public Map<String, Object> report() {
        List<Hostel> hs = hostels();
        List<HostelBuilding> bs = buildings();
        List<HostelRoom> rs = rooms();
        List<HostelBed> bd = beds();
        List<HostelAllocation> al = allocations();
        List<HostelFee> fs = fees();
        BigDecimal outstanding = fs.stream().map(f -> f.getAmountDue().subtract(f.getAmountPaid())).reduce(BigDecimal.ZERO, BigDecimal::add);
        return Map.of("hostels", hs.size(), "buildings", bs.size(), "rooms", rs.size(), "beds", bd.size(), "occupiedBeds", bd.stream().filter(b -> "OCCUPIED".equals(b.getStatus())).count(), "availableBeds", bd.stream().filter(b -> "AVAILABLE".equals(b.getStatus())).count(), "activeAllocations", al.stream().filter(a -> "ACTIVE".equals(a.getStatus())).count(), "outstandingFees", outstanding, "overdueFees", fs.stream().filter(f -> f.getDueDate() != null && f.getDueDate().isBefore(java.time.LocalDate.now()) && !"PAID".equals(f.getStatus())).count());
    }
    public HostelAttendance updateAttendance(Long id, AttendanceRequest r) {

        HostelAttendance x = get(
                attendance.findByIdAndOrganization_Id(id, orgId()),
                "Hostel attendance not found"
        );

        HostelAllocation a = get(
                allocations.findByIdAndOrganization_Id(r.allocationId(), orgId()),
                "Allocation not found"
        );

        if (!"ACTIVE".equals(a.getStatus())) {
            throw new IllegalStateException(
                    "Attendance can only be updated for active hostel allocations"
            );
        }

        String newStatus = r.status() == null
                ? ""
                : r.status().trim().toUpperCase(Locale.ROOT);

        if (!Set.of("PRESENT", "ABSENT", "LATE", "LEAVE").contains(newStatus)) {
            throw new IllegalArgumentException("Invalid attendance status");
        }

        boolean duplicate = attendance
                .findAllByOrganization_IdOrderByIdDesc(orgId())
                .stream()
                .anyMatch(existing ->
                        !existing.getId().equals(id)
                                && existing.getAllocation().getId().equals(a.getId())
                                && existing.getAttendanceDate().equals(r.attendanceDate())
                );

        if (duplicate) {
            throw new IllegalStateException(
                    "Attendance already exists for this allocation and date"
            );
        }

        x.setAllocation(a);
        x.setStudentId(a.getStudentId());
        x.setAttendanceDate(r.attendanceDate());
        x.setStatus(newStatus);
        x.setMarkedAt(LocalDateTime.now());
        x.setMarkedBy(currentUser.getUserId());
        x.setRemarks(r.remarks());

        return attendance.save(x);
    }
    public void deleteAttendance(Long id) {

        HostelAttendance x = get(
                attendance.findByIdAndOrganization_Id(id, orgId()),
                "Hostel attendance not found"
        );

        attendance.delete(x);
    }

}
