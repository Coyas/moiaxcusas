package com.terrasystem.moiaxcusas.service;

import com.terrasystem.moiaxcusas.dto.order.*;
import com.terrasystem.moiaxcusas.entity.*;
import com.terrasystem.moiaxcusas.entity.enums.*;
import com.terrasystem.moiaxcusas.exception.*;
import com.terrasystem.moiaxcusas.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final AddressRepository addressRepository;
    private final UserRepository userRepository;
    private final PaymentRepository paymentRepository;
    private final InvoiceService invoiceService;
    private final OrderStatusHistoryRepository orderStatusHistoryRepository;
    private final OrderNotificationService orderNotificationService;

    @Transactional(readOnly = true)
    public Page<OrderResponse> findByUser(UUID userId, Pageable pageable) {
        return orderRepository.findByUserId(userId, pageable).map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public Page<OrderResponse> findAll(String status, Pageable pageable) {
        if (status == null || status.isBlank()) {
            return orderRepository.findAll(pageable).map(this::toResponse);
        }
        OrderStatus filter = OrderStatus.valueOf(status.toUpperCase());
        return orderRepository.findByStatus(filter, pageable).map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public OrderResponse findById(UUID id) {
        return toResponse(getOrder(id));
    }

    @Transactional
    public OrderResponse create(UUID userId, CreateOrderRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Address address = addressRepository.findById(req.addressId())
                .orElseThrow(() -> new ResourceNotFoundException("Address not found"));

        Order order = new Order();
        order.setUser(user);
        order.setAddress(address);
        order.setStatus(OrderStatus.PENDING);

        List<OrderItem> items = new ArrayList<>();
        BigDecimal total = BigDecimal.ZERO;

        for (OrderItemRequest itemReq : req.items()) {
            Product product = productRepository.findById(itemReq.productId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + itemReq.productId()));
            int updated = productRepository.decrementStock(product.getId(), itemReq.quantity());
            if (updated == 0) {
                throw new BusinessException("Stock insuficiente para: " + product.getName());
            }

            OrderItem item = new OrderItem();
            item.setOrder(order);
            item.setProduct(product);
            item.setQuantity(itemReq.quantity());
            item.setUnitPrice(product.getPrice());
            items.add(item);

            total = total.add(product.getPrice().multiply(BigDecimal.valueOf(itemReq.quantity())));
        }

        order.setTotal(total);
        order.setItems(items);
        Order saved = orderRepository.save(order);
        recordStatusChange(saved, OrderStatus.PENDING);

        Payment payment = new Payment();
        payment.setOrder(saved);
        payment.setMethod(PaymentMethod.valueOf(req.paymentMethod().toUpperCase()));
        payment.setAmount(total);
        payment.setStatus(PaymentStatus.PENDING);
        Payment savedPayment = paymentRepository.save(payment);

        saved.setPayment(savedPayment);
        orderNotificationService.orderConfirmed(saved);
        return toResponse(saved);
    }

    @Transactional
    public OrderResponse updateStatus(UUID id, String status) {
        Order order = getOrder(id);
        OrderStatus newStatus = OrderStatus.valueOf(status.toUpperCase());
        order.setStatus(newStatus);
        Order saved = orderRepository.save(order);
        recordStatusChange(saved, newStatus);
        if (newStatus == OrderStatus.CONFIRMED) {
            invoiceService.generateForOrder(saved.getId());
        }
        orderNotificationService.statusChanged(saved, newStatus);
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public byte[] exportCsv(String status) {
        List<Order> orders = status != null && !status.isBlank()
                ? orderRepository.findByStatus(OrderStatus.valueOf(status.toUpperCase()), Pageable.unpaged()).getContent()
                : orderRepository.findAll();

        StringBuilder csv = new StringBuilder("ID,Estado,Total,Pagamento,Data,Itens,Cliente\n");
        for (Order o : orders) {
            String paymentStatus = o.getPayment() != null ? o.getPayment().getStatus().name() : "";
            csv.append(o.getId()).append(',')
                    .append(o.getStatus()).append(',')
                    .append(o.getTotal()).append(',')
                    .append(paymentStatus).append(',')
                    .append(o.getCreatedAt()).append(',')
                    .append(o.getItems() != null ? o.getItems().size() : 0).append(',')
                    .append(csvEscape(o.getUser().getName()))
                    .append('\n');
        }
        return csv.toString().getBytes(StandardCharsets.UTF_8);
    }

    private String csvEscape(String value) {
        if (value == null) return "";
        if (value.contains(",") || value.contains("\"") || value.contains("\n")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }

    @Transactional
    public OrderResponse updateTracking(UUID id, String trackingNumber, String carrier) {
        Order order = getOrder(id);
        order.setTrackingNumber(trackingNumber);
        order.setCarrier(carrier);
        return toResponse(orderRepository.save(order));
    }

    private void recordStatusChange(Order order, OrderStatus status) {
        orderStatusHistoryRepository.save(
                OrderStatusHistory.builder().order(order).status(status).build());
    }

    private Order getOrder(UUID id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
    }

    private OrderResponse toResponse(Order o) {
        List<OrderItemResponse> items = o.getItems() != null
                ? o.getItems().stream().map(i -> new OrderItemResponse(
                    i.getProduct().getId(),
                    i.getProduct().getName(),
                    i.getQuantity(),
                    i.getUnitPrice())).toList()
                : List.of();
        String paymentStatus = o.getPayment() != null ? o.getPayment().getStatus().name() : null;
        List<OrderStatusHistoryResponse> history = orderStatusHistoryRepository
                .findByOrderIdOrderByChangedAtAsc(o.getId()).stream()
                .map(h -> new OrderStatusHistoryResponse(h.getStatus().name(), h.getChangedAt()))
                .toList();
        return new OrderResponse(
                o.getId(), o.getStatus().name(), o.getTotal(),
                o.getAddress() != null ? o.getAddress().getId() : null,
                items, paymentStatus, o.getCreatedAt(), history,
                o.getTrackingNumber(), o.getCarrier());
    }
}
