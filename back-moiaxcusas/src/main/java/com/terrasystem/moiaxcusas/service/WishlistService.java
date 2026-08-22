package com.terrasystem.moiaxcusas.service;

import com.terrasystem.moiaxcusas.dto.product.ProductResponse;
import com.terrasystem.moiaxcusas.entity.Product;
import com.terrasystem.moiaxcusas.entity.User;
import com.terrasystem.moiaxcusas.entity.WishlistItem;
import com.terrasystem.moiaxcusas.exception.ResourceNotFoundException;
import com.terrasystem.moiaxcusas.repository.ProductRepository;
import com.terrasystem.moiaxcusas.repository.UserRepository;
import com.terrasystem.moiaxcusas.repository.WishlistItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class WishlistService {

    private final WishlistItemRepository wishlistItemRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final ProductService productService;

    @Transactional(readOnly = true)
    public List<ProductResponse> findByUser(UUID userId) {
        List<Product> products = wishlistItemRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(WishlistItem::getProduct)
                .toList();
        return productService.toResponseList(products);
    }

    @Transactional
    public void add(UUID userId, UUID productId) {
        if (wishlistItemRepository.existsByUserIdAndProductId(userId, productId)) return;
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        wishlistItemRepository.save(WishlistItem.builder().user(user).product(product).build());
    }

    @Transactional
    public void remove(UUID userId, UUID productId) {
        wishlistItemRepository.deleteByUserIdAndProductId(userId, productId);
    }
}
