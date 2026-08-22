package com.terrasystem.moiaxcusas.controller;

import com.terrasystem.moiaxcusas.dto.order.ReturnRequestPayload;
import com.terrasystem.moiaxcusas.dto.order.ReturnRequestResponse;
import com.terrasystem.moiaxcusas.service.ReturnRequestService;
import com.terrasystem.moiaxcusas.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.UUID;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ReturnRequestController {

    private final ReturnRequestService returnRequestService;
    private final UserService userService;

    @PostMapping("/orders/{orderId}/return")
    public ResponseEntity<ReturnRequestResponse> create(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable UUID orderId,
            @Valid @RequestBody ReturnRequestPayload payload) {
        UUID userId = userService.findByEmail(userDetails.getUsername()).id();
        return ResponseEntity.status(HttpStatus.CREATED).body(
                returnRequestService.create(userId, orderId, payload.reason()));
    }

    @GetMapping("/orders/{orderId}/return")
    public ResponseEntity<ReturnRequestResponse> findByOrder(@PathVariable UUID orderId) {
        return returnRequestService.findByOrder(orderId)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/admin/returns")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<ReturnRequestResponse>> findPending(Pageable pageable) {
        return ResponseEntity.ok(returnRequestService.findPending(pageable));
    }

    @PutMapping("/admin/returns/{id}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ReturnRequestResponse> approve(@PathVariable UUID id) {
        return ResponseEntity.ok(returnRequestService.approve(id));
    }

    @PutMapping("/admin/returns/{id}/reject")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ReturnRequestResponse> reject(@PathVariable UUID id) {
        return ResponseEntity.ok(returnRequestService.reject(id));
    }
}
