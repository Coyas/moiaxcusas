package com.terrasystem.moiaxcusas.service;

import com.terrasystem.moiaxcusas.entity.Product;
import com.terrasystem.moiaxcusas.entity.StockNotification;
import com.terrasystem.moiaxcusas.exception.ResourceNotFoundException;
import com.terrasystem.moiaxcusas.repository.ProductRepository;
import com.terrasystem.moiaxcusas.repository.StockNotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class StockNotificationService {

    private final StockNotificationRepository stockNotificationRepository;
    private final ProductRepository productRepository;
    private final EmailService emailService;

    @Transactional
    public void register(UUID productId, String email) {
        if (stockNotificationRepository.existsByProductIdAndEmailIgnoreCaseAndNotifiedAtIsNull(productId, email)) return;
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        stockNotificationRepository.save(StockNotification.builder().product(product).email(email).build());
    }

    /** Called once a product's stock moves from 0 to positive; emails everyone waiting and clears the queue. */
    @Transactional
    public void notifyBackInStock(Product product) {
        List<StockNotification> pending = stockNotificationRepository.findByProductIdAndNotifiedAtIsNull(product.getId());
        if (pending.isEmpty()) return;
        Instant now = Instant.now();
        for (StockNotification notification : pending) {
            emailService.send(
                    notification.getEmail(),
                    "\"" + product.getName() + "\" já está disponível",
                    "Olá,\n\nO produto \"" + product.getName() + "\" que estavas à espera voltou a estar disponível em stock. Não percas tempo!");
            notification.setNotifiedAt(now);
        }
        stockNotificationRepository.saveAll(pending);
    }
}
