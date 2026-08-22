package com.terrasystem.moiaxcusas.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/**
 * Simple internal email "sender" for now: logs the message instead of using a real SMTP
 * account, which the project doesn't have configured yet. Swap for a real provider
 * (JavaMailSender, SES, SendGrid...) once one is available.
 */
@Service
@Slf4j
public class LoggingEmailService implements EmailService {

    @Override
    public void send(String to, String subject, String body) {
        log.info("[EMAIL] To: {} | Subject: {}\n{}", to, subject, body);
    }
}
