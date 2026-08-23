package com.terrasystem.moiaxcusas.controller;

import com.terrasystem.moiaxcusas.dto.order.*;
import com.terrasystem.moiaxcusas.dto.shipment.*;
import com.terrasystem.moiaxcusas.service.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.UUID;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;
    private final UserService userService;
    private final ShipmentService shipmentService;

    @GetMapping("/orders")
    public ResponseEntity<Page<OrderResponse>> myOrders(
            @AuthenticationPrincipal UserDetails userDetails, Pageable pageable) {
        UUID userId = userService.findByEmail(userDetails.getUsername()).id();
        return ResponseEntity.ok(orderService.findByUser(userId, pageable));
    }

    @GetMapping("/admin/orders")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<OrderResponse>> allOrders(
            @RequestParam(required = false) String status, Pageable pageable) {
        return ResponseEntity.ok(orderService.findAll(status, pageable));
    }

    @GetMapping("/admin/orders/export")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<byte[]> exportOrders(@RequestParam(required = false) String status) {
        byte[] csv = orderService.exportCsv(status);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"encomendas.csv\"")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(csv);
    }

    @GetMapping("/orders/{id}")
    public ResponseEntity<OrderResponse> findById(@PathVariable UUID id) {
        return ResponseEntity.ok(orderService.findById(id));
    }

    @PostMapping("/orders")
    public ResponseEntity<OrderResponse> create(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody CreateOrderRequest req) {
        UUID userId = userService.findByEmail(userDetails.getUsername()).id();
        return ResponseEntity.status(HttpStatus.CREATED).body(orderService.create(userId, req));
    }

    @PutMapping("/orders/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<OrderResponse> updateStatus(
            @PathVariable UUID id, @RequestParam String status) {
        return ResponseEntity.ok(orderService.updateStatus(id, status));
    }

    @PostMapping("/admin/orders/{id}/shipment")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ShipmentResponse> dispatchShipment(
            @PathVariable UUID id, @Valid @RequestBody ShipmentDispatchRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(shipmentService.dispatch(id, req));
    }

    @PutMapping("/admin/shipments/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ShipmentResponse> updateShipmentStatus(
            @PathVariable UUID id, @RequestParam String status) {
        return ResponseEntity.ok(shipmentService.updateStatus(id, status));
    }

    @PutMapping("/admin/shipments/{id}/tracking")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ShipmentResponse> updateShipmentTracking(
            @PathVariable UUID id, @Valid @RequestBody ShipmentTrackingRequest req) {
        return ResponseEntity.ok(shipmentService.updateTracking(id, req));
    }
}
