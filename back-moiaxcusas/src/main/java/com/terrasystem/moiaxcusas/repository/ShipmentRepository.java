package com.terrasystem.moiaxcusas.repository;

import com.terrasystem.moiaxcusas.entity.Shipment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;

public interface ShipmentRepository extends JpaRepository<Shipment, UUID> {
    boolean existsByOrderId(UUID orderId);
}
