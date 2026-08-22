package com.terrasystem.moiaxcusas.controller;

import com.terrasystem.moiaxcusas.dto.product.ProductResponse;
import com.terrasystem.moiaxcusas.service.WishlistService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/users/{userId}/wishlist")
@RequiredArgsConstructor
public class WishlistController {

    private final WishlistService wishlistService;

    @GetMapping
    public ResponseEntity<List<ProductResponse>> findByUser(@PathVariable UUID userId) {
        return ResponseEntity.ok(wishlistService.findByUser(userId));
    }

    @PostMapping("/{productId}")
    public ResponseEntity<Void> add(@PathVariable UUID userId, @PathVariable UUID productId) {
        wishlistService.add(userId, productId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{productId}")
    public ResponseEntity<Void> remove(@PathVariable UUID userId, @PathVariable UUID productId) {
        wishlistService.remove(userId, productId);
        return ResponseEntity.noContent().build();
    }
}
