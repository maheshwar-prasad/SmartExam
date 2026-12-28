package com.smartexam.transport.service;

import com.smartexam.organization.repository.OrganizationRepository;
import com.smartexam.security.service.CurrentUserService;
import com.smartexam.student.repository.StudentRepository;
import com.smartexam.transport.dto.TransportDtos.*;
import com.smartexam.transport.entity.*;
import com.smartexam.transport.repository.*;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class TransportService {
    private final CurrentUserService currentUser;
    private final OrganizationRepository organizations;
    private final StudentRepository students;
    private final TransportVehicleRepository vehicles;
    private final TransportDriverRepository drivers;
    private final TransportRouteRepository routes;
    private final TransportStopRepository stops;
    private final StudentTransportAssignmentRepository assignments;
    private final TransportFeeRepository fees;

    private Long org() {
        return currentUser.getOrganizationId();
    }

    private com.smartexam.organization.entity.Organization organization() {
        return organizations.findById(org()).orElseThrow(() -> new EntityNotFoundException("Organization not found"));
    }

    private <T> T required(T value, String message) {
        if (value == null)
            throw new IllegalArgumentException(message);
        return value;
    }

    private <T> T scoped(java.util.Optional<T> value, String message) {
        return value.orElseThrow(() -> new EntityNotFoundException(message));
    }

    public List<TransportVehicle> vehicles() {
        return vehicles.findAllByOrganization_IdOrderByIdDesc(org());
    }

    public TransportVehicle saveVehicle(Long id, VehicleRequest r) {
        TransportVehicle x = id == null ? new TransportVehicle() : scoped(vehicles.findByIdAndOrganization_Id(id, org()), "Vehicle not found");
        x.setOrganization(organization());
        x.setRegistrationNumber(r.registrationNumber().trim().toUpperCase());
        x.setVehicleType(r.vehicleType());
        x.setCapacity(r.capacity());
        x.setMakeModel(r.makeModel());
        x.setStatus(r.status() == null ? "ACTIVE" : r.status());
        x.setInsuranceExpiry(r.insuranceExpiry());
        x.setFitnessExpiry(r.fitnessExpiry());
        x.setPermitExpiry(r.permitExpiry());
        x.setPollutionExpiry(r.pollutionExpiry());
        x.setLastServiceDate(r.lastServiceDate());
        x.setNextServiceDate(r.nextServiceDate());
        x.setNotes(r.notes());
        return vehicles.save(x);
    }

    public void deleteVehicle(Long id) {
        vehicles.delete(scoped(vehicles.findByIdAndOrganization_Id(id, org()), "Vehicle not found"));
    }

    public List<TransportDriver> drivers() {
        return drivers.findAllByOrganization_IdOrderByIdDesc(org());
    }

    public TransportDriver saveDriver(Long id, DriverRequest r) {
        TransportDriver x = id == null ? new TransportDriver() : scoped(drivers.findByIdAndOrganization_Id(id, org()), "Driver not found");
        x.setOrganization(organization());
        x.setDriverCode(r.driverCode());
        x.setFullName(r.fullName());
        x.setMobile(r.mobile());
        x.setEmail(r.email());
        x.setLicenseNumber(r.licenseNumber());
        x.setLicenseType(r.licenseType());
        x.setLicenseExpiry(r.licenseExpiry());
        x.setJoiningDate(r.joiningDate());
        x.setEmergencyContact(r.emergencyContact());
        x.setPoliceVerificationExpiry(r.policeVerificationExpiry());
        x.setStatus(r.status() == null ? "ACTIVE" : r.status());
        return drivers.save(x);
    }

    public void deleteDriver(Long id) {
        drivers.delete(scoped(drivers.findByIdAndOrganization_Id(id, org()), "Driver not found"));
    }

    public List<TransportRoute> routes() {
        return routes.findAllByOrganization_IdOrderByIdDesc(org());
    }

    public TransportRoute saveRoute(Long id, RouteRequest r) {
        TransportRoute x = id == null ? new TransportRoute() : scoped(routes.findByIdAndOrganization_Id(id, org()), "Route not found");
        x.setOrganization(organization());
        x.setRouteCode(r.routeCode());
        x.setName(r.name());
        x.setStartPoint(r.startPoint());
        x.setEndPoint(r.endPoint());
        x.setEstimatedMinutes(r.estimatedMinutes());
        x.setDistanceKm(r.distanceKm());
        x.setMorningDeparture(r.morningDeparture());
        x.setAfternoonDeparture(r.afternoonDeparture());
        x.setStatus(r.status() == null ? "ACTIVE" : r.status());
        x.setNotes(r.notes());
        return routes.save(x);
    }

    public void deleteRoute(Long id) {
        routes.delete(scoped(routes.findByIdAndOrganization_Id(id, org()), "Route not found"));
    }

    public List<TransportStop> stops() {
        return stops.findAllByOrganization_IdOrderByIdDesc(org());
    }

    public TransportStop saveStop(Long id, StopRequest r) {
        TransportRoute route = scoped(routes.findByIdAndOrganization_Id(r.routeId(), org()), "Route not found");
        TransportStop x = id == null ? new TransportStop() : scoped(stops.findByIdAndOrganization_Id(id, org()), "Stop not found");
        x.setOrganization(organization());
        x.setRoute(route);
        x.setName(r.name());
        x.setAddress(r.address());
        x.setLatitude(r.latitude());
        x.setLongitude(r.longitude());
        x.setPickupTime(r.pickupTime());
        x.setDropTime(r.dropTime());
        x.setSequenceNo(r.sequenceNo());
        x.setMonthlyFee(r.monthlyFee());
        return stops.save(x);
    }

    public void deleteStop(Long id) {
        stops.delete(scoped(stops.findByIdAndOrganization_Id(id, org()), "Stop not found"));
    }

    public List<StudentTransportAssignment> assignments() {
        return assignments.findAllByOrganization_IdOrderByIdDesc(org());
    }

    public StudentTransportAssignment saveAssignment(Long id, AssignmentRequest r) {
        if (!students.existsByIdAndOrganizationId(r.studentId(), org()))
            throw new EntityNotFoundException("Student not found");
        TransportRoute route = scoped(routes.findByIdAndOrganization_Id(r.routeId(), org()), "Route not found");
        TransportStop stop = scoped(stops.findByIdAndOrganization_Id(r.stopId(), org()), "Stop not found");
        if (!stop.getRoute().getId().equals(route.getId()))
            throw new IllegalArgumentException("Selected stop does not belong to selected route");
        TransportVehicle vehicle = r.vehicleId() == null ? null : scoped(vehicles.findByIdAndOrganization_Id(r.vehicleId(), org()), "Vehicle not found");
        StudentTransportAssignment x = id == null ? new StudentTransportAssignment() : scoped(assignments.findByIdAndOrganization_Id(id, org()), "Assignment not found");
        x.setOrganization(organization());
        x.setStudentId(r.studentId());
        x.setAcademicYear(r.academicYear());
        x.setRoute(route);
        x.setStop(stop);
        x.setVehicle(vehicle);
        x.setPickupRequired(r.pickupRequired() == null ? true : r.pickupRequired());
        x.setDropRequired(r.dropRequired() == null ? true : r.dropRequired());
        x.setMonthlyFee(r.monthlyFee());
        x.setStartDate(r.startDate());
        x.setEndDate(r.endDate());
        x.setStatus(r.status() == null ? "ACTIVE" : r.status());
        x.setRemarks(r.remarks());
        return assignments.save(x);
    }

    public void deleteAssignment(Long id) {
        assignments.delete(scoped(assignments.findByIdAndOrganization_Id(id, org()), "Assignment not found"));
    }

    public List<TransportFee> fees() {
        return fees.findAllByOrganization_IdOrderByIdDesc(org());
    }

    public TransportFee createFee(FeeRequest r) {
        StudentTransportAssignment a = scoped(assignments.findByIdAndOrganization_Id(r.assignmentId(), org()), "Transport assignment not found");
        TransportFee f = new TransportFee();
        f.setOrganization(organization());
        f.setAssignment(a);
        f.setStudentId(a.getStudentId());
        f.setFeeMonth(r.feeMonth());
        f.setAmountDue(r.amountDue());
        f.setAmountPaid(BigDecimal.ZERO);
        f.setDueDate(r.dueDate());
        f.setStatus("UNPAID");
        return fees.save(f);
    }

    public TransportFee payFee(Long id, PaymentRequest r) {
        TransportFee f = scoped(fees.findByIdAndOrganization_Id(id, org()), "Fee not found");
        BigDecimal paid = f.getAmountPaid().add(r.amount());
        if (paid.compareTo(f.getAmountDue()) > 0)
            throw new IllegalArgumentException("Payment exceeds outstanding balance");
        f.setAmountPaid(paid);
        f.setPaidOn(r.paidOn());
        f.setPaymentMode(r.paymentMode());
        f.setTransactionReference(r.transactionReference());
        f.setStatus(paid.compareTo(f.getAmountDue()) == 0 ? "PAID" : "PARTIAL");
        return fees.save(f);
    }

    public Object summary() {
        List<TransportVehicle> v = vehicles();
        List<TransportDriver> d = drivers();
        List<StudentTransportAssignment> a = assignments();
        List<TransportFee> f = fees();
        return java.util.Map.of("vehicles", v.size(), "drivers", d.size(), "routes", routes().size(), "stops", stops().size(), "activeAssignments", a.stream().filter(x -> "ACTIVE".equals(x.getStatus())).count(), "feeDue", f.stream().map(x -> x.getAmountDue().subtract(x.getAmountPaid())).reduce(BigDecimal.ZERO, BigDecimal::add), "overdueFees", f.stream().filter(x -> x.getDueDate() != null && x.getDueDate().isBefore(java.time.LocalDate.now()) && !"PAID".equals(x.getStatus())).count());
    }
}
