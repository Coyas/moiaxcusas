package com.terrasystem.moiaxcusas.service;

import com.terrasystem.moiaxcusas.entity.Product;
import com.terrasystem.moiaxcusas.entity.WishlistItem;
import com.terrasystem.moiaxcusas.repository.WishlistItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class WishlistNotificationService {

    private final WishlistItemRepository wishlistItemRepository;
    private final EmailService emailService;

    /** Called once a product's price drops; emails everyone who has it in their wishlist. */
    @Transactional(readOnly = true)
    public void notifyPriceDrop(Product product, BigDecimal oldPrice) {
        List<WishlistItem> items = wishlistItemRepository.findByProductId(product.getId());
        for (WishlistItem item : items) {
            emailService.send(
                    item.getUser().getEmail(),
                    "Baixou o preço de \"" + product.getName() + "\"",
                    "Olá " + item.getUser().getName() + ",\n\nUm produto na tua wishlist ficou mais barato: \"" + product.getName()
                            + "\" já custa " + product.getPrice() + " EUR (antes " + oldPrice + " EUR).");
        }
    }
}
