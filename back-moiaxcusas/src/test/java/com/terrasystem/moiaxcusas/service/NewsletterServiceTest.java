package com.terrasystem.moiaxcusas.service;

import com.terrasystem.moiaxcusas.dto.newsletter.NewsletterCampaignRequest;
import com.terrasystem.moiaxcusas.dto.newsletter.NewsletterCampaignResponse;
import com.terrasystem.moiaxcusas.entity.Coupon;
import com.terrasystem.moiaxcusas.entity.NewsletterCampaign;
import com.terrasystem.moiaxcusas.entity.NewsletterSubscriber;
import com.terrasystem.moiaxcusas.entity.enums.DiscountType;
import com.terrasystem.moiaxcusas.exception.BusinessException;
import com.terrasystem.moiaxcusas.repository.NewsletterCampaignRepository;
import com.terrasystem.moiaxcusas.repository.NewsletterSubscriberRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.contains;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class NewsletterServiceTest {

    @Mock private NewsletterSubscriberRepository subscriberRepository;
    @Mock private NewsletterCampaignRepository campaignRepository;
    @Mock private EmailService emailService;
    @Mock private CouponService couponService;

    @InjectMocks
    private NewsletterService newsletterService;

    @Test
    void subscribeCreatesNewSubscriberWhenNoneExists() {
        when(subscriberRepository.findByEmailIgnoreCase("jane@example.com")).thenReturn(Optional.empty());

        newsletterService.subscribe("jane@example.com");

        verify(subscriberRepository).save(argThat(s -> s.getEmail().equals("jane@example.com") && s.isActive()));
    }

    @Test
    void subscribeReactivatesAnUnsubscribedEmail() {
        NewsletterSubscriber existing = NewsletterSubscriber.builder().email("jane@example.com").active(false).build();
        when(subscriberRepository.findByEmailIgnoreCase("jane@example.com")).thenReturn(Optional.of(existing));

        newsletterService.subscribe("jane@example.com");

        assertThat(existing.isActive()).isTrue();
        assertThat(existing.getUnsubscribedAt()).isNull();
        verify(subscriberRepository).save(existing);
    }

    @Test
    void subscribeIsIdempotentForAnAlreadyActiveEmail() {
        NewsletterSubscriber existing = NewsletterSubscriber.builder().email("jane@example.com").active(true).build();
        when(subscriberRepository.findByEmailIgnoreCase("jane@example.com")).thenReturn(Optional.of(existing));

        newsletterService.subscribe("jane@example.com");

        verify(subscriberRepository, never()).save(any());
    }

    @Test
    void unsubscribeDeactivatesAnActiveSubscriber() {
        NewsletterSubscriber existing = NewsletterSubscriber.builder().email("jane@example.com").active(true).build();
        when(subscriberRepository.findByEmailIgnoreCase("jane@example.com")).thenReturn(Optional.of(existing));

        newsletterService.unsubscribe("jane@example.com");

        assertThat(existing.isActive()).isFalse();
        assertThat(existing.getUnsubscribedAt()).isNotNull();
        verify(subscriberRepository).save(existing);
    }

    @Test
    void unsubscribeOfUnknownEmailDoesNothing() {
        when(subscriberRepository.findByEmailIgnoreCase("ghost@example.com")).thenReturn(Optional.empty());

        newsletterService.unsubscribe("ghost@example.com");

        verify(subscriberRepository, never()).save(any());
    }

    @Test
    void sendCampaignEmailsEveryActiveSubscriberAndRecordsTheCampaign() {
        NewsletterSubscriber s1 = NewsletterSubscriber.builder().email("a@example.com").active(true).build();
        NewsletterSubscriber s2 = NewsletterSubscriber.builder().email("b@example.com").active(true).build();
        when(subscriberRepository.findByActiveTrue()).thenReturn(List.of(s1, s2));
        when(campaignRepository.save(any(NewsletterCampaign.class))).thenAnswer(inv -> inv.getArgument(0));

        NewsletterCampaignResponse response = newsletterService.sendCampaign(
                new NewsletterCampaignRequest("Promoção", "Descontos esta semana!", null));

        verify(emailService).send("a@example.com", "Promoção", "Descontos esta semana!");
        verify(emailService).send("b@example.com", "Promoção", "Descontos esta semana!");
        assertThat(response.recipientCount()).isEqualTo(2);
        assertThat(response.couponCode()).isNull();
        verifyNoInteractions(couponService);
    }

    @Test
    void sendCampaignWithAValidCouponAppendsItToTheEmailAndRecordsIt() {
        NewsletterSubscriber s1 = NewsletterSubscriber.builder().email("a@example.com").active(true).build();
        Coupon coupon = Coupon.builder().code("VERAO10").discountType(DiscountType.PERCENTAGE)
                .discountValue(new BigDecimal("10")).build();
        when(subscriberRepository.findByActiveTrue()).thenReturn(List.of(s1));
        when(couponService.validate("verao10")).thenReturn(coupon);
        when(campaignRepository.save(any(NewsletterCampaign.class))).thenAnswer(inv -> inv.getArgument(0));

        NewsletterCampaignResponse response = newsletterService.sendCampaign(
                new NewsletterCampaignRequest("Promoção", "Descontos esta semana!", "verao10"));

        verify(emailService).send(eq("a@example.com"), eq("Promoção"), contains("VERAO10"));
        assertThat(response.couponCode()).isEqualTo("VERAO10");
        assertThat(response.body()).contains("VERAO10").contains("10%");
    }

    @Test
    void sendCampaignWithAnInvalidCouponFailsBeforeSendingAnyEmail() {
        when(couponService.validate("ghost")).thenThrow(new BusinessException("Cupão inválido"));

        assertThatThrownBy(() -> newsletterService.sendCampaign(
                new NewsletterCampaignRequest("Promoção", "Descontos esta semana!", "ghost")))
                .isInstanceOf(BusinessException.class);

        verifyNoInteractions(emailService);
        verify(campaignRepository, never()).save(any());
    }
}
