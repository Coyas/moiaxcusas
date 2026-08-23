package com.terrasystem.moiaxcusas.service;

import com.terrasystem.moiaxcusas.dto.shipment.*;
import com.terrasystem.moiaxcusas.entity.Order;
import com.terrasystem.moiaxcusas.entity.Shipment;
import com.terrasystem.moiaxcusas.entity.enums.ShipmentCarrier;
import com.terrasystem.moiaxcusas.entity.enums.ShipmentStatus;
import com.terrasystem.moiaxcusas.exception.BusinessException;
import com.terrasystem.moiaxcusas.exception.ResourceNotFoundException;
import com.terrasystem.moiaxcusas.repository.OrderRepository;
import com.terrasystem.moiaxcusas.repository.ShipmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.Instant;
import java.util.UUID;

/**
 * Formalizes what used to be a free-text tracking-number field on Order into a structured
 * shipment record — the entry point for later plugging in real carriers (CTT, Uber Direct...)
 * behind the same {@code carrier} field, without changing this flow.
 */
@Service
@RequiredArgsConstructor
public class ShipmentService {

    private final ShipmentRepository shipmentRepository;
    private final OrderRepository orderRepository;
    private final OrderService orderService;
    private final OrderNotificationService orderNotificationService;

    /** Dispatches an order (must be CONFIRMED): creates its shipment and advances the order to SHIPPED. */
    @Transactional
    public ShipmentResponse dispatch(UUID orderId, ShipmentDispatchRequest req) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        if (shipmentRepository.existsByOrderId(orderId)) {
            throw new BusinessException("Esta encomenda já tem um envio criado");
        }

        Shipment shipment = Shipment.builder()
                .order(order)
                .carrier(parseCarrier(req.carrier()))
                .status(ShipmentStatus.DISPATCHED)
                .trackingNumber(req.trackingNumber())
                .trackingUrl(req.trackingUrl())
                .dispatchedAt(Instant.now())
                .build();
        Shipment saved = shipmentRepository.save(shipment);

        // Reuses the existing CONFIRMED→SHIPPED validation and invoice-generation side effect.
        orderService.updateStatus(orderId, "SHIPPED");
        orderNotificationService.shipmentDispatched(order, saved);

        return toResponse(saved);
    }

    @Transactional
    public ShipmentResponse updateStatus(UUID shipmentId, String status) {
        Shipment shipment = getShipment(shipmentId);
        ShipmentStatus newStatus = parseStatus(status);
        if (newStatus == ShipmentStatus.DISPATCHED) {
            throw new BusinessException("Um envio só fica \"Despachado\" no momento em que é criado");
        }
        shipment.setStatus(newStatus);
        if (newStatus == ShipmentStatus.DELIVERED) {
            shipment.setDeliveredAt(Instant.now());
            // Reuses the existing SHIPPED→DELIVERED validation and confirmation email.
            orderService.updateStatus(shipment.getOrder().getId(), "DELIVERED");
        }
        return toResponse(shipmentRepository.save(shipment));
    }

    @Transactional
    public ShipmentResponse updateTracking(UUID shipmentId, ShipmentTrackingRequest req) {
        Shipment shipment = getShipment(shipmentId);
        shipment.setTrackingNumber(req.trackingNumber());
        shipment.setTrackingUrl(req.trackingUrl());
        return toResponse(shipmentRepository.save(shipment));
    }

    private ShipmentCarrier parseCarrier(String carrier) {
        try {
            return ShipmentCarrier.valueOf(carrier.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new BusinessException("Transportadora inválida: " + carrier);
        }
    }

    private ShipmentStatus parseStatus(String status) {
        try {
            return ShipmentStatus.valueOf(status.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new BusinessException("Estado de envio inválido: " + status);
        }
    }

    private Shipment getShipment(UUID id) {
        return shipmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Shipment not found"));
    }

    private ShipmentResponse toResponse(Shipment s) {
        return new ShipmentResponse(
                s.getId(), s.getOrder().getId(), s.getCarrier().name(), s.getStatus().name(),
                s.getTrackingNumber(), s.getTrackingUrl(), s.getCreatedAt(), s.getDispatchedAt(), s.getDeliveredAt());
    }
}
