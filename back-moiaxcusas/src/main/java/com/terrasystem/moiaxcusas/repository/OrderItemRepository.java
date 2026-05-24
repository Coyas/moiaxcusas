package com.terrasystem.moiaxcusas.repository;

import com.terrasystem.moiaxcusas.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;

public interface OrderItemRepository extends JpaRepository<OrderItem, UUID> {
}
