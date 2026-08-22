package com.terrasystem.moiaxcusas.controller;

import com.terrasystem.moiaxcusas.dto.review.*;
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
public class ReviewController {

    private final ReviewService reviewService;
    private final UserService userService;

    @GetMapping("/products/{productId}/reviews")
    public ResponseEntity<Page<ReviewResponse>> findByProduct(
            @PathVariable UUID productId, Pageable pageable) {
        return ResponseEntity.ok(reviewService.findByProduct(productId, pageable));
    }

    @GetMapping("/users/{userId}/reviews")
    public ResponseEntity<Page<ReviewResponse>> findByUser(
            @PathVariable UUID userId, Pageable pageable) {
        return ResponseEntity.ok(reviewService.findByUser(userId, pageable));
    }

    @PostMapping("/products/{productId}/reviews")
    public ResponseEntity<ReviewResponse> create(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable UUID productId,
            @Valid @RequestBody ReviewRequest req) {
        UUID userId = userService.findByEmail(userDetails.getUsername()).id();
        return ResponseEntity.status(HttpStatus.CREATED).body(reviewService.create(userId, productId, req));
    }

    @DeleteMapping("/reviews/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        reviewService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/admin/reviews/pending")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<ReviewResponse>> findPending(Pageable pageable) {
        return ResponseEntity.ok(reviewService.findPending(pageable));
    }

    @PutMapping("/admin/reviews/{id}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ReviewResponse> approve(@PathVariable UUID id) {
        return ResponseEntity.ok(reviewService.approve(id));
    }
}
