package com.terrasystem.moiaxcusas.service;

import com.terrasystem.moiaxcusas.dto.newsletter.*;
import com.terrasystem.moiaxcusas.entity.Coupon;
import com.terrasystem.moiaxcusas.entity.NewsletterCampaign;
import com.terrasystem.moiaxcusas.entity.NewsletterSubscriber;
import com.terrasystem.moiaxcusas.entity.enums.DiscountType;
import com.terrasystem.moiaxcusas.repository.NewsletterCampaignRepository;
import com.terrasystem.moiaxcusas.repository.NewsletterSubscriberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NewsletterService {

    private final NewsletterSubscriberRepository subscriberRepository;
    private final NewsletterCampaignRepository campaignRepository;
    private final EmailService emailService;
    private final CouponService couponService;

    @Transactional
    public void subscribe(String email) {
        NewsletterSubscriber subscriber = subscriberRepository.findByEmailIgnoreCase(email).orElse(null);
        if (subscriber == null) {
            subscriberRepository.save(NewsletterSubscriber.builder().email(email).build());
            return;
        }
        if (!subscriber.isActive()) {
            subscriber.setActive(true);
            subscriber.setUnsubscribedAt(null);
            subscriberRepository.save(subscriber);
        }
    }

    @Transactional
    public void unsubscribe(String email) {
        subscriberRepository.findByEmailIgnoreCase(email).ifPresent(subscriber -> {
            if (!subscriber.isActive()) return;
            subscriber.setActive(false);
            subscriber.setUnsubscribedAt(Instant.now());
            subscriberRepository.save(subscriber);
        });
    }

    @Transactional(readOnly = true)
    public Page<NewsletterSubscriberResponse> findSubscribers(Pageable pageable) {
        return subscriberRepository.findAllByOrderByCreatedAtDesc(pageable)
                .map(s -> new NewsletterSubscriberResponse(s.getId(), s.getEmail(), s.isActive(), s.getCreatedAt()));
    }

    @Transactional(readOnly = true)
    public Page<NewsletterCampaignResponse> findCampaigns(Pageable pageable) {
        return campaignRepository.findAllByOrderBySentAtDesc(pageable).map(this::toResponse);
    }

    @Transactional
    public NewsletterCampaignResponse sendCampaign(NewsletterCampaignRequest req) {
        String couponCode = null;
        String body = req.body();
        if (req.couponCode() != null && !req.couponCode().isBlank()) {
            Coupon coupon = couponService.validate(req.couponCode());
            couponCode = coupon.getCode();
            body = body + "\n\n---\nUsa o código " + couponCode + " e poupa " + discountLabel(coupon) + ".";
        }

        List<NewsletterSubscriber> subscribers = subscriberRepository.findByActiveTrue();
        for (NewsletterSubscriber subscriber : subscribers) {
            emailService.send(subscriber.getEmail(), req.subject(), body);
        }
        NewsletterCampaign campaign = NewsletterCampaign.builder()
                .subject(req.subject())
                .body(body)
                .recipientCount(subscribers.size())
                .couponCode(couponCode)
                .build();
        return toResponse(campaignRepository.save(campaign));
    }

    private String discountLabel(Coupon coupon) {
        return coupon.getDiscountType() == DiscountType.PERCENTAGE
                ? coupon.getDiscountValue() + "%"
                : coupon.getDiscountValue() + " EUR";
    }

    private NewsletterCampaignResponse toResponse(NewsletterCampaign c) {
        return new NewsletterCampaignResponse(
                c.getId(), c.getSubject(), c.getBody(), c.getRecipientCount(), c.getCouponCode(), c.getSentAt());
    }
}
