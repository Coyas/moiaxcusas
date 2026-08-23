package com.terrasystem.moiaxcusas.controller;

import com.terrasystem.moiaxcusas.dto.newsletter.*;
import com.terrasystem.moiaxcusas.service.NewsletterService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
public class NewsletterController {

    private final NewsletterService newsletterService;

    @PostMapping("/api/newsletter/subscribe")
    public ResponseEntity<Void> subscribe(@Valid @RequestBody NewsletterSubscribeRequest req) {
        newsletterService.subscribe(req.email());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/api/newsletter/unsubscribe")
    public ResponseEntity<Void> unsubscribe(@Valid @RequestBody NewsletterSubscribeRequest req) {
        newsletterService.unsubscribe(req.email());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/api/admin/newsletter/subscribers")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<NewsletterSubscriberResponse>> findSubscribers(Pageable pageable) {
        return ResponseEntity.ok(newsletterService.findSubscribers(pageable));
    }

    @GetMapping("/api/admin/newsletter/campaigns")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<NewsletterCampaignResponse>> findCampaigns(Pageable pageable) {
        return ResponseEntity.ok(newsletterService.findCampaigns(pageable));
    }

    @PostMapping("/api/admin/newsletter/campaigns")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<NewsletterCampaignResponse> sendCampaign(@Valid @RequestBody NewsletterCampaignRequest req) {
        return ResponseEntity.ok(newsletterService.sendCampaign(req));
    }
}
