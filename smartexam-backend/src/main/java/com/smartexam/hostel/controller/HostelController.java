package com.smartexam.hostel.controller;

import com.smartexam.hostel.dto.HostelDtos.*;
import com.smartexam.hostel.service.HostelService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/hostel")
@RequiredArgsConstructor
public class HostelController {
    private final HostelService service;

    @GetMapping("/hostels")
    public Object hostels() {
        return service.hostels();
    }

    @PostMapping("/hostels")
    @ResponseStatus(HttpStatus.CREATED)
    public Object createHostel(@Valid @RequestBody HostelRequest r) {
        return service.saveHostel(null, r);
    }

    @PutMapping("/hostels/{id}")
    public Object updateHostel(@PathVariable Long id, @Valid @RequestBody HostelRequest r) {
        return service.saveHostel(id, r);
    }

    @DeleteMapping("/hostels/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteHostel(@PathVariable Long id) {
        service.deleteHostel(id);
    }

    @GetMapping("/buildings")
    public Object buildings() {
        return service.buildings();
    }

    @PostMapping("/buildings")
    @ResponseStatus(HttpStatus.CREATED)
    public Object createBuilding(@Valid @RequestBody BuildingRequest r) {
        return service.saveBuilding(null, r);
    }

    @PutMapping("/buildings/{id}")
    public Object updateBuilding(@PathVariable Long id, @Valid @RequestBody BuildingRequest r) {
        return service.saveBuilding(id, r);
    }

    @DeleteMapping("/buildings/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteBuilding(@PathVariable Long id) {
        service.deleteBuilding(id);
    }

    @GetMapping("/rooms")
    public Object rooms() {
        return service.rooms();
    }

    @PostMapping("/rooms")
    @ResponseStatus(HttpStatus.CREATED)
    public Object createRoom(@Valid @RequestBody RoomRequest r) {
        return service.saveRoom(null, r);
    }

    @PutMapping("/rooms/{id}")
    public Object updateRoom(@PathVariable Long id, @Valid @RequestBody RoomRequest r) {
        return service.saveRoom(id, r);
    }

    @DeleteMapping("/rooms/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteRoom(@PathVariable Long id) {
        service.deleteRoom(id);
    }

    @GetMapping("/beds")
    public Object beds() {
        return service.beds();
    }

    @PostMapping("/beds")
    @ResponseStatus(HttpStatus.CREATED)
    public Object createBed(@Valid @RequestBody BedRequest r) {
        return service.saveBed(null, r);
    }

    @PutMapping("/beds/{id}")
    public Object updateBed(@PathVariable Long id, @Valid @RequestBody BedRequest r) {
        return service.saveBed(id, r);
    }

    @DeleteMapping("/beds/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteBed(@PathVariable Long id) {
        service.deleteBed(id);
    }

    @GetMapping("/allocation")
    public Object allocations() {
        return service.allocations();
    }

    @PostMapping("/allocation")
    @ResponseStatus(HttpStatus.CREATED)
    public Object allocate(@Valid @RequestBody AllocationRequest r) {
        return service.allocate(r);
    }

    @PostMapping("/allocation/{id}/checkout")
    public Object checkout(@PathVariable Long id) {
        return service.checkout(id);
    }

    @GetMapping("/attendance")
    public Object attendance() {
        return service.attendance();
    }

    @PostMapping("/attendance")
    public Object markAttendance(@Valid @RequestBody AttendanceRequest r) {
        return service.markAttendance(r);
    }

    @GetMapping("/fees")
    public Object fees() {
        return service.fees();
    }

    @PostMapping("/fees")
    @ResponseStatus(HttpStatus.CREATED)
    public Object createFee(@Valid @RequestBody FeeRequest r) {
        return service.createFee(r);
    }

    @PostMapping("/fees/{id}/payments")
    public Object payFee(@PathVariable Long id, @Valid @RequestBody PaymentRequest r) {
        return service.payFee(id, r);
    }

    @GetMapping("/fees/{id}/payments")
    public Object feePaymentHistory(@PathVariable Long id) {
        return service.feePaymentHistory(id);
    }

    @GetMapping("/reports/summary")
    public Object report() {
        return service.report();
    }
    @PutMapping("/attendance/{id}")
    public Object updateAttendance(
            @PathVariable Long id,
            @Valid @RequestBody AttendanceRequest request) {

        return service.updateAttendance(id, request);
    }

    @DeleteMapping("/attendance/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteAttendance(@PathVariable Long id) {
        service.deleteAttendance(id);
    }
}
