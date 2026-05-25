package com.terrasystem.moiaxcusas.controller;

import com.terrasystem.moiaxcusas.dto.address.*;
import com.terrasystem.moiaxcusas.dto.user.*;
import com.terrasystem.moiaxcusas.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<UserResponse>> findAll(Pageable pageable) {
        return ResponseEntity.ok(userService.findAll(pageable));
    }

    @GetMapping("/users/{id}")
    public ResponseEntity<UserResponse> findById(@PathVariable UUID id) {
        return ResponseEntity.ok(userService.findById(id));
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<UserResponse> update(@PathVariable UUID id, @Valid @RequestBody UpdateUserRequest req) {
        return ResponseEntity.ok(userService.update(id, req));
    }

    @PutMapping("/users/{id}/password")
    public ResponseEntity<Void> changePassword(@PathVariable UUID id, @Valid @RequestBody ChangePasswordRequest req) {
        userService.changePassword(id, req);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/users/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        userService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/users/{userId}/addresses")
    public ResponseEntity<List<AddressResponse>> getAddresses(@PathVariable UUID userId) {
        return ResponseEntity.ok(userService.getAddresses(userId));
    }

    @PostMapping("/users/{userId}/addresses")
    public ResponseEntity<AddressResponse> addAddress(
            @PathVariable UUID userId, @Valid @RequestBody AddressRequest req) {
        return ResponseEntity.ok(userService.addAddress(userId, req));
    }

    @DeleteMapping("/addresses/{addressId}")
    public ResponseEntity<Void> deleteAddress(@PathVariable UUID addressId) {
        userService.deleteAddress(addressId);
        return ResponseEntity.noContent().build();
    }
}
