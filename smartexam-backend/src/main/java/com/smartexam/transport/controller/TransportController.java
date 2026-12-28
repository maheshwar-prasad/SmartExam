package com.smartexam.transport.controller;

import com.smartexam.transport.dto.TransportDtos.*;
import com.smartexam.transport.service.TransportService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/transport")
@RequiredArgsConstructor
public class TransportController {
    private final TransportService service;

    @GetMapping("/vehicles")
    public Object vehicles() {
        return service.vehicles();
    }

    @PostMapping("/vehicles")
    @ResponseStatus(HttpStatus.CREATED)
    public Object createVehicle(@Valid @RequestBody VehicleRequest r) {
        return service.saveVehicle(null, r);
    }

    @PutMapping("/vehicles/{id}")
    public Object updateVehicle(@PathVariable Long id, @Valid @RequestBody VehicleRequest r) {
        return service.saveVehicle(id, r);
    }

    @DeleteMapping("/vehicles/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteVehicle(@PathVariable Long id) {
        service.deleteVehicle(id);
    }

    @GetMapping("/drivers")
    public Object drivers() {
        return service.drivers();
    }

    @PostMapping("/drivers")
    @ResponseStatus(HttpStatus.CREATED)
    public Object createDriver(@Valid @RequestBody DriverRequest r) {
        return service.saveDriver(null, r);
    }

    @PutMapping("/drivers/{id}")
    public Object updateDriver(@PathVariable Long id, @Valid @RequestBody DriverRequest r) {
        return service.saveDriver(id, r);
    }

    @DeleteMapping("/drivers/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteDriver(@PathVariable Long id) {
        service.deleteDriver(id);
    }

    @GetMapping("/routes")
    public Object routes() {
        return service.routes();
    }

    @PostMapping("/routes")
    @ResponseStatus(HttpStatus.CREATED)
    public Object createRoute(@Valid @RequestBody RouteRequest r) {
        return service.saveRoute(null, r);
    }

    @PutMapping("/routes/{id}")
    public Object updateRoute(@PathVariable Long id, @Valid @RequestBody RouteRequest r) {
        return service.saveRoute(id, r);
    }

    @DeleteMapping("/routes/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteRoute(@PathVariable Long id) {
        service.deleteRoute(id);
    }

    @GetMapping("/stops")
    public Object stops() {
        return service.stops();
    }

    @PostMapping("/stops")
    @ResponseStatus(HttpStatus.CREATED)
    public Object createStop(@Valid @RequestBody StopRequest r) {
        return service.saveStop(null, r);
    }

    @PutMapping("/stops/{id}")
    public Object updateStop(@PathVariable Long id, @Valid @RequestBody StopRequest r) {
        return service.saveStop(id, r);
    }

    @DeleteMapping("/stops/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteStop(@PathVariable Long id) {
        service.deleteStop(id);
    }

    @GetMapping("/students")
    public Object assignments() {
        return service.assignments();
    }

    @PostMapping("/students")
    @ResponseStatus(HttpStatus.CREATED)
    public Object createAssignment(@Valid @RequestBody AssignmentRequest r) {
        return service.saveAssignment(null, r);
    }

    @PutMapping("/students/{id}")
    public Object updateAssignment(@PathVariable Long id, @Valid @RequestBody AssignmentRequest r) {
        return service.saveAssignment(id, r);
    }

    @DeleteMapping("/students/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteAssignment(@PathVariable Long id) {
        service.deleteAssignment(id);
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

    @GetMapping("/reports/summary")
    public Object summary() {
        return service.summary();
    }
}
