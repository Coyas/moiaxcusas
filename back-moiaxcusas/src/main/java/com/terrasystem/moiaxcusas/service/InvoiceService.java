package com.terrasystem.moiaxcusas.service;

import com.terrasystem.moiaxcusas.dto.invoice.InvoiceResponse;
import com.terrasystem.moiaxcusas.entity.Address;
import com.terrasystem.moiaxcusas.entity.Invoice;
import com.terrasystem.moiaxcusas.entity.Order;
import com.terrasystem.moiaxcusas.entity.OrderItem;
import com.terrasystem.moiaxcusas.exception.BusinessException;
import com.terrasystem.moiaxcusas.exception.ResourceNotFoundException;
import com.terrasystem.moiaxcusas.repository.InvoiceRepository;
import com.terrasystem.moiaxcusas.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoField;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final OrderRepository orderRepository;

    @Value("${app.invoice.company-name}")
    private String companyName;

    @Value("${app.invoice.company-nif}")
    private String companyNif;

    @Value("${app.invoice.company-address}")
    private String companyAddress;

    @Value("${app.invoice.tax-rate}")
    private BigDecimal defaultTaxRate;

    private static final DateTimeFormatter DATE_FMT =
            DateTimeFormatter.ofPattern("dd/MM/yyyy").withZone(ZoneId.of("Europe/Lisbon"));

    @Transactional
    public InvoiceResponse generateForOrder(UUID orderId) {
        return toResponse(getOrCreateInvoice(orderId));
    }

    @Transactional(readOnly = true)
    public InvoiceResponse findByOrder(UUID orderId) {
        Invoice invoice = invoiceRepository.findByOrderId(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Fatura ainda não emitida para esta encomenda"));
        return toResponse(invoice);
    }

    @Transactional(readOnly = true)
    public Page<InvoiceResponse> findAll(Pageable pageable) {
        return invoiceRepository.findAll(pageable).map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public Page<InvoiceResponse> findByUser(UUID userId, Pageable pageable) {
        return invoiceRepository.findByOrderUserId(userId, pageable).map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public byte[] renderPdf(UUID orderId) {
        Invoice invoice = invoiceRepository.findByOrderId(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Fatura ainda não emitida para esta encomenda"));
        return renderPdf(invoice);
    }

    /** Idempotent: returns the existing invoice for the order, or creates one from the order's current total. */
    private Invoice getOrCreateInvoice(UUID orderId) {
        return invoiceRepository.findByOrderId(orderId).orElseGet(() -> {
            Order order = orderRepository.findById(orderId)
                    .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

            BigDecimal gross = order.getTotal();
            BigDecimal rate = defaultTaxRate;
            BigDecimal net = gross.divide(BigDecimal.ONE.add(rate.divide(BigDecimal.valueOf(100))), 2, RoundingMode.HALF_UP);
            BigDecimal tax = gross.subtract(net);

            Address addr = order.getAddress();
            String customerAddress = addr != null
                    ? "%s, %s %s".formatted(addr.getStreet(), addr.getZipCode(), addr.getCity())
                    : null;

            long seq = invoiceRepository.nextInvoiceNumber();
            int year = java.time.Instant.now().atZone(ZoneId.of("Europe/Lisbon")).get(ChronoField.YEAR);
            String number = "FT %d/%d".formatted(year, seq);

            Invoice invoice = Invoice.builder()
                    .order(order)
                    .number(number)
                    .netAmount(net)
                    .taxAmount(tax)
                    .grossAmount(gross)
                    .taxRate(rate)
                    .customerName(order.getUser().getName())
                    .customerNif(order.getUser().getNif())
                    .customerAddress(customerAddress)
                    .build();
            return invoiceRepository.save(invoice);
        });
    }

    private byte[] renderPdf(Invoice invoice) {
        Order order = invoice.getOrder();
        try (PDDocument doc = new PDDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PDPage page = new PDPage(PDRectangle.A4);
            doc.addPage(page);

            PDType1Font regular = new PDType1Font(Standard14Fonts.FontName.HELVETICA);
            PDType1Font bold = new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD);

            float margin = 50;
            float width = PDRectangle.A4.getWidth() - 2 * margin;
            float y = PDRectangle.A4.getHeight() - margin;

            try (PDPageContentStream cs = new PDPageContentStream(doc, page)) {
                y = text(cs, bold, 20, margin, y, companyName);
                y = text(cs, regular, 9, margin, y - 2, "NIF: " + companyNif + "  ·  " + companyAddress);

                y -= 20;
                y = text(cs, bold, 14, margin, y, "FATURA-RECIBO " + invoice.getNumber());
                y = text(cs, regular, 9, margin, y - 2, "Data de emissão: " + DATE_FMT.format(invoice.getIssueDate()));

                y -= 20;
                y = text(cs, bold, 10, margin, y, "Cliente");
                y = text(cs, regular, 9, margin, y - 2, invoice.getCustomerName());
                y = text(cs, regular, 9, margin, y - 2,
                        invoice.getCustomerNif() != null ? "NIF: " + invoice.getCustomerNif() : "Consumidor final");
                if (invoice.getCustomerAddress() != null) {
                    y = text(cs, regular, 9, margin, y - 2, invoice.getCustomerAddress());
                }

                y -= 20;
                float colProduto = margin, colQtd = margin + width - 200, colPreco = margin + width - 130, colSub = margin + width - 60;
                y = text(cs, bold, 9, colProduto, y, "Produto");
                text(cs, bold, 9, colQtd, y + textHeight(9), "Qtd.");
                text(cs, bold, 9, colPreco, y + textHeight(9), "Preço Unit.");
                text(cs, bold, 9, colSub, y + textHeight(9), "Subtotal");
                y -= 4;
                cs.setLineWidth(0.5f);
                cs.moveTo(margin, y);
                cs.lineTo(margin + width, y);
                cs.stroke();
                y -= 14;

                for (OrderItem item : order.getItems()) {
                    BigDecimal subtotal = item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
                    text(cs, regular, 9, colProduto, y, truncate(item.getProduct().getName(), 45));
                    text(cs, regular, 9, colQtd, y, String.valueOf(item.getQuantity()));
                    text(cs, regular, 9, colPreco, y, money(item.getUnitPrice()));
                    text(cs, regular, 9, colSub, y, money(subtotal));
                    y -= 16;
                }

                y -= 6;
                cs.setLineWidth(0.5f);
                cs.moveTo(margin, y);
                cs.lineTo(margin + width, y);
                cs.stroke();
                y -= 18;

                float labelX = margin + width - 200;
                y = totalsLine(cs, regular, labelX, colSub, y, "Total sem IVA", money(invoice.getNetAmount()));
                y = totalsLine(cs, regular, labelX, colSub, y, "IVA (" + invoice.getTaxRate().stripTrailingZeros().toPlainString() + "%)", money(invoice.getTaxAmount()));
                y = totalsLine(cs, bold, labelX, colSub, y, "Total", money(invoice.getGrossAmount()));

                y -= 30;
                text(cs, regular, 8, margin, y, "Documento emitido por sistema de faturação interno — não certificado pela Autoridade Tributária.");
            }

            doc.save(out);
            return out.toByteArray();
        } catch (IOException e) {
            throw new BusinessException("Erro ao gerar PDF da fatura");
        }
    }

    private float text(PDPageContentStream cs, PDType1Font font, float size, float x, float y, String value) throws IOException {
        cs.beginText();
        cs.setFont(font, size);
        cs.newLineAtOffset(x, y);
        cs.showText(value);
        cs.endText();
        return y - textHeight(size);
    }

    private float totalsLine(PDPageContentStream cs, PDType1Font font, float labelX, float valueX, float y, String label, String value) throws IOException {
        text(cs, font, 10, labelX, y, label);
        text(cs, font, 10, valueX, y, value);
        return y - 16;
    }

    private float textHeight(float size) {
        return size + 4;
    }

    private String money(BigDecimal value) {
        return value.setScale(2, RoundingMode.HALF_UP) + " €";
    }

    private String truncate(String value, int max) {
        return value.length() > max ? value.substring(0, max - 1) + "…" : value;
    }

    private InvoiceResponse toResponse(Invoice i) {
        return new InvoiceResponse(
                i.getId(), i.getOrder().getId(), i.getNumber(), i.getIssueDate(),
                i.getNetAmount(), i.getTaxAmount(), i.getGrossAmount(), i.getTaxRate(),
                i.getCustomerName(), i.getCustomerNif(), i.getStatus().name());
    }
}
