package com.terrasystem.moiaxcusas.service;

import com.terrasystem.moiaxcusas.dto.shipment.ShipmentDispatchRequest;
import com.terrasystem.moiaxcusas.dto.shipment.ShipmentResponse;
import com.terrasystem.moiaxcusas.dto.shipment.ShipmentTrackingRequest;
import com.terrasystem.moiaxcusas.entity.Order;
import com.terrasystem.moiaxcusas.entity.Shipment;
import com.terrasystem.moiaxcusas.entity.enums.ShipmentCarrier;
import com.terrasystem.moiaxcusas.entity.enums.ShipmentStatus;
import com.terrasystem.moiaxcusas.exception.BusinessException;
import com.terrasystem.moiaxcusas.repository.OrderRepository;
import com.terrasystem.moiaxcusas.repository.ShipmentRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ShipmentServiceTest {

    @Mock private ShipmentRepository shipmentRepository;
    @Mock private OrderRepository orderRepository;
    @Mock private OrderService orderService;
    @Mock private OrderNotificationService orderNotificationService;

    @InjectMocks
    private ShipmentService shipmentService;

    @Test
    void dispatchCreatesTheShipmentAndAdvancesTheOrderToShipped() {
        UUID orderId = UUID.randomUUID();
        Order order = Order.builder().id(orderId).build();
        when(orderRepository.findById(orderId)).thenReturn(Optional.of(order));
        when(shipmentRepository.existsByOrderId(orderId)).thenReturn(false);
        when(shipmentRepository.save(any(Shipment.class))).thenAnswer(inv -> inv.getArgument(0));

        ShipmentResponse response = shipmentService.dispatch(orderId,
                new ShipmentDispatchRequest("ctt", "PT123456789", "https://ctt.pt/track/PT123456789"));

        assertThat(response.carrier()).isEqualTo("CTT");
        assertThat(response.status()).isEqualTo("DISPATCHED");
        assertThat(response.trackingNumber()).isEqualTo("PT123456789");
        verify(orderService).updateStatus(orderId, "SHIPPED");
        verify(orderNotificationService).shipmentDispatched(eq(order), any(Shipment.class));
    }

    @Test
    void dispatchFailsWhenTheOrderAlreadyHasAShipment() {
        UUID orderId = UUID.randomUUID();
        when(orderRepository.findById(orderId)).thenReturn(Optional.of(Order.builder().id(orderId).build()));
        when(shipmentRepository.existsByOrderId(orderId)).thenReturn(true);

        assertThatThrownBy(() -> shipmentService.dispatch(orderId, new ShipmentDispatchRequest("manual", null, null)))
                .isInstanceOf(BusinessException.class);

        verify(shipmentRepository, never()).save(any());
        verifyNoInteractions(orderService);
    }

    @Test
    void dispatchRejectsAnUnknownCarrierWithABusinessExceptionInsteadOf500() {
        UUID orderId = UUID.randomUUID();
        when(orderRepository.findById(orderId)).thenReturn(Optional.of(Order.builder().id(orderId).build()));
        when(shipmentRepository.existsByOrderId(orderId)).thenReturn(false);

        assertThatThrownBy(() -> shipmentService.dispatch(orderId, new ShipmentDispatchRequest("dhl", null, null)))
                .isInstanceOf(BusinessException.class);

        verify(shipmentRepository, never()).save(any());
    }

    @Test
    void updateStatusRejectsAnUnknownStatusWithABusinessExceptionInsteadOf500() {
        UUID shipmentId = UUID.randomUUID();
        Shipment shipment = Shipment.builder().id(shipmentId).order(Order.builder().id(UUID.randomUUID()).build())
                .carrier(ShipmentCarrier.CTT).status(ShipmentStatus.DISPATCHED).build();
        when(shipmentRepository.findById(shipmentId)).thenReturn(Optional.of(shipment));

        assertThatThrownBy(() -> shipmentService.updateStatus(shipmentId, "TELEPORTED"))
                .isInstanceOf(BusinessException.class);

        verify(shipmentRepository, never()).save(any());
    }

    @Test
    void updateStatusToDeliveredCascadesToTheOrderAndStampsDeliveredAt() {
        UUID orderId = UUID.randomUUID();
        UUID shipmentId = UUID.randomUUID();
        Order order = Order.builder().id(orderId).build();
        Shipment shipment = Shipment.builder().id(shipmentId).order(order).carrier(ShipmentCarrier.CTT)
                .status(ShipmentStatus.IN_TRANSIT).build();
        when(shipmentRepository.findById(shipmentId)).thenReturn(Optional.of(shipment));
        when(shipmentRepository.save(any(Shipment.class))).thenAnswer(inv -> inv.getArgument(0));

        ShipmentResponse response = shipmentService.updateStatus(shipmentId, "DELIVERED");

        assertThat(response.status()).isEqualTo("DELIVERED");
        assertThat(response.deliveredAt()).isNotNull();
        verify(orderService).updateStatus(orderId, "DELIVERED");
    }

    @Test
    void updateStatusToInTransitDoesNotTouchTheOrder() {
        UUID shipmentId = UUID.randomUUID();
        Shipment shipment = Shipment.builder().id(shipmentId).order(Order.builder().id(UUID.randomUUID()).build())
                .carrier(ShipmentCarrier.CTT).status(ShipmentStatus.DISPATCHED).build();
        when(shipmentRepository.findById(shipmentId)).thenReturn(Optional.of(shipment));
        when(shipmentRepository.save(any(Shipment.class))).thenAnswer(inv -> inv.getArgument(0));

        shipmentService.updateStatus(shipmentId, "IN_TRANSIT");

        verifyNoInteractions(orderService);
    }

    @Test
    void updateStatusRejectsSettingItBackToDispatched() {
        UUID shipmentId = UUID.randomUUID();
        Shipment shipment = Shipment.builder().id(shipmentId).order(Order.builder().id(UUID.randomUUID()).build())
                .carrier(ShipmentCarrier.CTT).status(ShipmentStatus.IN_TRANSIT).build();
        when(shipmentRepository.findById(shipmentId)).thenReturn(Optional.of(shipment));

        assertThatThrownBy(() -> shipmentService.updateStatus(shipmentId, "DISPATCHED"))
                .isInstanceOf(BusinessException.class);

        verify(shipmentRepository, never()).save(any());
    }

    @Test
    void updateTrackingReplacesTheTrackingFields() {
        UUID shipmentId = UUID.randomUUID();
        Shipment shipment = Shipment.builder().id(shipmentId).order(Order.builder().id(UUID.randomUUID()).build())
                .carrier(ShipmentCarrier.CTT).status(ShipmentStatus.DISPATCHED).build();
        when(shipmentRepository.findById(shipmentId)).thenReturn(Optional.of(shipment));
        when(shipmentRepository.save(any(Shipment.class))).thenAnswer(inv -> inv.getArgument(0));

        ShipmentResponse response = shipmentService.updateTracking(shipmentId,
                new ShipmentTrackingRequest("NEWTRACK1", "https://ctt.pt/track/NEWTRACK1"));

        assertThat(response.trackingNumber()).isEqualTo("NEWTRACK1");
        assertThat(response.trackingUrl()).isEqualTo("https://ctt.pt/track/NEWTRACK1");
    }
}
