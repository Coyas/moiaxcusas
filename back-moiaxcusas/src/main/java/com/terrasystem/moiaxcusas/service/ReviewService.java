package com.terrasystem.moiaxcusas.service;

import com.terrasystem.moiaxcusas.dto.review.*;
import com.terrasystem.moiaxcusas.entity.*;
import com.terrasystem.moiaxcusas.exception.*;
import com.terrasystem.moiaxcusas.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    @Transactional(readOnly = true)
    public Page<ReviewResponse> findByProduct(UUID productId, Pageable pageable) {
        return reviewRepository.findByProductIdAndApprovedTrue(productId, pageable).map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public Page<ReviewResponse> findByUser(UUID userId, Pageable pageable) {
        return reviewRepository.findByUserId(userId, pageable).map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public Page<ReviewResponse> findPending(Pageable pageable) {
        return reviewRepository.findByApprovedFalse(pageable).map(this::toResponse);
    }

    @Transactional
    public ReviewResponse approve(UUID id) {
        Review review = reviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found"));
        review.setApproved(true);
        return toResponse(reviewRepository.save(review));
    }

    @Transactional
    public ReviewResponse create(UUID userId, UUID productId, ReviewRequest req) {
        if (reviewRepository.existsByUserIdAndProductId(userId, productId)) {
            throw new BusinessException("You have already reviewed this product");
        }
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        Review review = Review.builder()
                .user(user)
                .product(product)
                .rating(req.rating())
                .comment(req.comment())
                .build();
        try {
            return toResponse(reviewRepository.save(review));
        } catch (DataIntegrityViolationException e) {
            throw new BusinessException("You have already reviewed this product");
        }
    }

    @Transactional
    public void delete(UUID id) {
        if (!reviewRepository.existsById(id)) throw new ResourceNotFoundException("Review not found");
        reviewRepository.deleteById(id);
    }

    private ReviewResponse toResponse(Review r) {
        return new ReviewResponse(
                r.getId(), r.getUser().getId(), r.getUser().getName(),
                r.getRating(), r.getComment(), r.getCreatedAt(),
                r.isApproved(), r.getProduct().getId(), r.getProduct().getName());
    }
}
