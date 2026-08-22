package com.terrasystem.moiaxcusas.service;

import com.terrasystem.moiaxcusas.entity.Order;
import com.terrasystem.moiaxcusas.entity.enums.OrderStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class OrderNotificationService {

    private final EmailService emailService;

    public void orderConfirmed(Order order) {
        emailService.send(
                order.getUser().getEmail(),
                "Confirmámos a tua encomenda #" + shortId(order),
                "Olá " + order.getUser().getName() + ",\n\nRecebemos a tua encomenda #" + shortId(order)
                        + " no valor de " + order.getTotal() + " EUR. Vamos processá-la em breve.");
    }

    public void statusChanged(Order order, OrderStatus status) {
        if (status != OrderStatus.SHIPPED && status != OrderStatus.DELIVERED) return;
        String statusLabel = status == OrderStatus.SHIPPED ? "enviada" : "entregue";
        String tracking = status == OrderStatus.SHIPPED && order.getTrackingNumber() != null
                ? "\n\nNúmero de rastreio: " + order.getTrackingNumber()
                + (order.getCarrier() != null ? " (" + order.getCarrier() + ")" : "")
                : "";
        emailService.send(
                order.getUser().getEmail(),
                "A tua encomenda #" + shortId(order) + " foi " + statusLabel,
                "Olá " + order.getUser().getName() + ",\n\nA tua encomenda #" + shortId(order)
                        + " foi " + statusLabel + "." + tracking);
    }

    private String shortId(Order order) {
        return order.getId().toString().split("-")[0].toUpperCase();
    }
}
