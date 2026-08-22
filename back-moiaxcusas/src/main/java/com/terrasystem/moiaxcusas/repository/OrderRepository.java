package com.terrasystem.moiaxcusas.repository;

import com.terrasystem.moiaxcusas.entity.Order;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;

public interface OrderRepository extends JpaRepository<Order, UUID> {
    Page<Order> findByUserId(UUID userId, Pageable pageable);
    boolean existsByIdAndUserId(UUID id, UUID userId);
}
