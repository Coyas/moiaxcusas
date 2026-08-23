package com.terrasystem.moiaxcusas.service;

import com.terrasystem.moiaxcusas.entity.Order;
import com.terrasystem.moiaxcusas.entity.Shipment;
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

    /** SHIPPED is announced separately by {@link #shipmentDispatched}, once the tracking details exist. */
    public void statusChanged(Order order, OrderStatus status) {
        if (status != OrderStatus.DELIVERED) return;
        emailService.send(
                order.getUser().getEmail(),
                "A tua encomenda #" + shortId(order) + " foi entregue",
                "Olá " + order.getUser().getName() + ",\n\nA tua encomenda #" + shortId(order) + " foi entregue.");
    }

    public void shipmentDispatched(Order order, Shipment shipment) {
        String carrierLabel = switch (shipment.getCarrier()) {
            case CTT -> "CTT";
            case UBER_DIRECT -> "Uber Direct";
            case MANUAL -> "estafeta próprio";
        };
        String tracking = shipment.getTrackingNumber() != null
                ? "\n\nNúmero de rastreio: " + shipment.getTrackingNumber() + " (" + carrierLabel + ")"
                        + (shipment.getTrackingUrl() != null ? "\n" + shipment.getTrackingUrl() : "")
                : "\n\nTransportadora: " + carrierLabel;
        emailService.send(
                order.getUser().getEmail(),
                "A tua encomenda #" + shortId(order) + " foi enviada",
                "Olá " + order.getUser().getName() + ",\n\nA tua encomenda #" + shortId(order)
                        + " foi enviada." + tracking);
    }

    public void abandonedCartReminder(Order order) {
        emailService.send(
                order.getUser().getEmail(),
                "Ainda tens itens no carrinho",
                "Olá " + order.getUser().getName() + ",\n\nReparámos que a tua encomenda #" + shortId(order)
                        + " (" + order.getTotal() + " EUR) ainda não foi confirmada. Conclui a tua compra antes que o stock acabe!");
    }

    private String shortId(Order order) {
        return order.getId().toString().split("-")[0].toUpperCase();
    }
}
