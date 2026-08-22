package com.terrasystem.moiaxcusas.service;

public interface EmailService {
    void send(String to, String subject, String body);
}
