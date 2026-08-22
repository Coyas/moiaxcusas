package com.terrasystem.moiaxcusas.controller;

import com.terrasystem.moiaxcusas.dto.invoice.InvoiceResponse;
import com.terrasystem.moiaxcusas.repository.OrderRepository;
import com.terrasystem.moiaxcusas.service.InvoiceService;
import com.terrasystem.moiaxcusas.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class InvoiceController {

    private final InvoiceService invoiceService;
    private final UserService userService;
    private final OrderRepository orderRepository;

    @GetMapping("/orders/{orderId}/invoice")
    public ResponseEntity<InvoiceResponse> get(
            @PathVariable UUID orderId, @AuthenticationPrincipal UserDetails userDetails) {
        assertAccess(orderId, userDetails);
        return ResponseEntity.ok(invoiceService.findByOrder(orderId));
    }

    @GetMapping(value = "/orders/{orderId}/invoice/pdf", produces = MediaType.APPLICATION_PDF_VALUE)
    public ResponseEntity<byte[]> pdf(
            @PathVariable UUID orderId, @AuthenticationPrincipal UserDetails userDetails) {
        assertAccess(orderId, userDetails);
        InvoiceResponse invoice = invoiceService.findByOrder(orderId);
        byte[] pdf = invoiceService.renderPdf(orderId);
        String filename = invoice.number().replace("/", "-").replace(" ", "_") + ".pdf";
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .body(pdf);
    }

    @GetMapping("/admin/invoices")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<InvoiceResponse>> all(Pageable pageable) {
        return ResponseEntity.ok(invoiceService.findAll(pageable));
    }

    @PostMapping("/admin/orders/{orderId}/invoice")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<InvoiceResponse> generate(@PathVariable UUID orderId) {
        return ResponseEntity.status(HttpStatus.CREATED).body(invoiceService.generateForOrder(orderId));
    }

    private void assertAccess(UUID orderId, UserDetails userDetails) {
        boolean isAdmin = userDetails.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        if (isAdmin) return;
        UUID userId = userService.findByEmail(userDetails.getUsername()).id();
        if (!orderRepository.existsByIdAndUserId(orderId, userId)) {
            throw new AccessDeniedException("Sem acesso a esta fatura");
        }
    }
}
