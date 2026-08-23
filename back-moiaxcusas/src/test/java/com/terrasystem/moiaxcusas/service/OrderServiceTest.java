package com.terrasystem.moiaxcusas.service;

import com.terrasystem.moiaxcusas.dto.order.CreateOrderRequest;
import com.terrasystem.moiaxcusas.dto.order.OrderItemRequest;
import com.terrasystem.moiaxcusas.dto.order.OrderResponse;
import com.terrasystem.moiaxcusas.entity.*;
import com.terrasystem.moiaxcusas.entity.enums.OrderStatus;
import com.terrasystem.moiaxcusas.exception.BusinessException;
import com.terrasystem.moiaxcusas.repository.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock private OrderRepository orderRepository;
    @Mock private ProductRepository productRepository;
    @Mock private AddressRepository addressRepository;
    @Mock private UserRepository userRepository;
    @Mock private PaymentRepository paymentRepository;
    @Mock private InvoiceService invoiceService;
    @Mock private OrderStatusHistoryRepository orderStatusHistoryRepository;
    @Mock private OrderNotificationService orderNotificationService;
    @Mock private CouponService couponService;
    @Mock private ProductVariantRepository productVariantRepository;

    @InjectMocks
    private OrderService orderService;

    @Test
    void createComputesTotalAndDecrementsStockAtomically() {
        UUID userId = UUID.randomUUID();
        UUID productId = UUID.randomUUID();
        UUID addressId = UUID.randomUUID();

        User user = User.builder().id(userId).name("Jane").email("jane@example.com").build();
        Address address = Address.builder().id(addressId).user(user).build();
        Product product = Product.builder().id(productId).name("Halteres").price(new BigDecimal("189.00")).stock(8).build();

        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(addressRepository.findById(addressId)).thenReturn(Optional.of(address));
        when(productRepository.findById(productId)).thenReturn(Optional.of(product));
        when(productRepository.decrementStock(productId, 2)).thenReturn(1);
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));
        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> inv.getArgument(0));

        CreateOrderRequest req = new CreateOrderRequest(addressId, List.of(new OrderItemRequest(productId, 2, null)), "CARD", null);
        OrderResponse response = orderService.create(userId, req);

        assertThat(response.total()).isEqualByComparingTo("378.00");
        assertThat(response.items()).hasSize(1);
        verify(productRepository).decrementStock(productId, 2);
    }

    @Test
    void createFailsWhenStockInsufficient() {
        UUID userId = UUID.randomUUID();
        UUID productId = UUID.randomUUID();
        UUID addressId = UUID.randomUUID();

        User user = User.builder().id(userId).build();
        Address address = Address.builder().id(addressId).user(user).build();
        Product product = Product.builder().id(productId).name("Halteres").price(new BigDecimal("189.00")).stock(1).build();

        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(addressRepository.findById(addressId)).thenReturn(Optional.of(address));
        when(productRepository.findById(productId)).thenReturn(Optional.of(product));
        when(productRepository.decrementStock(productId, 5)).thenReturn(0);

        CreateOrderRequest req = new CreateOrderRequest(addressId, List.of(new OrderItemRequest(productId, 5, null)), "CARD", null);

        assertThatThrownBy(() -> orderService.create(userId, req))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("Halteres");

        verify(orderRepository, never()).save(any());
    }

    @Test
    void updateStatusToConfirmedTriggersInvoiceGeneration() {
        UUID orderId = UUID.randomUUID();
        Order order = Order.builder().id(orderId).status(OrderStatus.PENDING).total(BigDecimal.TEN).build();

        when(orderRepository.findById(orderId)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));

        orderService.updateStatus(orderId, "CONFIRMED");

        verify(invoiceService).generateForOrder(orderId);
    }

    @Test
    void updateStatusToShippedFromConfirmedAlsoGeneratesInvoice() {
        UUID orderId = UUID.randomUUID();
        Order order = Order.builder().id(orderId).status(OrderStatus.CONFIRMED).total(BigDecimal.TEN).build();

        when(orderRepository.findById(orderId)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));

        orderService.updateStatus(orderId, "SHIPPED");

        verify(invoiceService).generateForOrder(orderId);
    }

    @Test
    void updateStatusToCancelledDoesNotGenerateInvoice() {
        UUID orderId = UUID.randomUUID();
        Order order = Order.builder().id(orderId).status(OrderStatus.PENDING).total(BigDecimal.TEN).build();

        when(orderRepository.findById(orderId)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));

        orderService.updateStatus(orderId, "CANCELLED");

        verify(invoiceService, never()).generateForOrder(any());
    }

    @Test
    void updateStatusToCancelledIsAllowedBeforeDelivery() {
        UUID orderId = UUID.randomUUID();
        Order order = Order.builder().id(orderId).status(OrderStatus.SHIPPED).total(BigDecimal.TEN).build();

        when(orderRepository.findById(orderId)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));

        OrderResponse response = orderService.updateStatus(orderId, "CANCELLED");

        assertThat(response.status()).isEqualTo("CANCELLED");
    }

    @Test
    void updateStatusToCancelledIsRejectedOnceDelivered() {
        UUID orderId = UUID.randomUUID();
        Order order = Order.builder().id(orderId).status(OrderStatus.DELIVERED).total(BigDecimal.TEN).build();

        when(orderRepository.findById(orderId)).thenReturn(Optional.of(order));

        assertThatThrownBy(() -> orderService.updateStatus(orderId, "CANCELLED"))
                .isInstanceOf(BusinessException.class);

        verify(orderRepository, never()).save(any());
    }

    @Test
    void updateStatusToRefundedIsAllowedFromAnyState() {
        UUID orderId = UUID.randomUUID();
        Order order = Order.builder().id(orderId).status(OrderStatus.DELIVERED).total(BigDecimal.TEN).build();

        when(orderRepository.findById(orderId)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));

        OrderResponse response = orderService.updateStatus(orderId, "REFUNDED");

        assertThat(response.status()).isEqualTo("REFUNDED");
    }

    @Test
    void updateStatusRejectsSkippingAheadInTheForwardFlow() {
        UUID orderId = UUID.randomUUID();
        Order order = Order.builder().id(orderId).status(OrderStatus.PENDING).total(BigDecimal.TEN).build();

        when(orderRepository.findById(orderId)).thenReturn(Optional.of(order));

        assertThatThrownBy(() -> orderService.updateStatus(orderId, "SHIPPED"))
                .isInstanceOf(BusinessException.class);

        verify(orderRepository, never()).save(any());
    }

    @Test
    void updateStatusRejectsMovingBackwardsInTheForwardFlow() {
        UUID orderId = UUID.randomUUID();
        Order order = Order.builder().id(orderId).status(OrderStatus.SHIPPED).total(BigDecimal.TEN).build();

        when(orderRepository.findById(orderId)).thenReturn(Optional.of(order));

        assertThatThrownBy(() -> orderService.updateStatus(orderId, "CONFIRMED"))
                .isInstanceOf(BusinessException.class);

        verify(orderRepository, never()).save(any());
    }
}
