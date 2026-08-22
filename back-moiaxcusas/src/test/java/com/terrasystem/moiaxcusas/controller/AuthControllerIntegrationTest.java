package com.terrasystem.moiaxcusas.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.terrasystem.moiaxcusas.AbstractIntegrationTest;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class AuthControllerIntegrationTest extends AbstractIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Test
    void registerCreatesUserAndReturnsToken() throws Exception {
        String email = "novo-" + UUID.randomUUID() + "@example.com";
        String body = objectMapper.writeValueAsString(new RegisterPayload("Novo Utilizador", email, "password123", null));

        mockMvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.email").value(email))
                .andExpect(jsonPath("$.role").value("CUSTOMER"));
    }

    @Test
    void registerWithDuplicateEmailFails() throws Exception {
        String body = objectMapper.writeValueAsString(
                new RegisterPayload("Cliente Demo", "cliente@moiaxcusas.com", "password123", null));

        mockMvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isBadRequest());
    }

    @Test
    void loginWithSeededUserSucceeds() throws Exception {
        String body = objectMapper.writeValueAsString(new LoginPayload("cliente@moiaxcusas.com", "password"));

        mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.role").value("CUSTOMER"));
    }

    @Test
    void loginWithWrongPasswordReturnsUnauthorized() throws Exception {
        String body = objectMapper.writeValueAsString(new LoginPayload("cliente@moiaxcusas.com", "wrong-password"));

        mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void meWithoutTokenIsRejected() throws Exception {
        // No JWT means Spring Security treats the request as anonymous, which fails
        // the `anyRequest().authenticated()` rule as a 403 rather than a 401.
        mockMvc.perform(get("/api/auth/me"))
                .andExpect(result -> assertThat(result.getResponse().getStatus()).isIn(401, 403));
    }

    private record RegisterPayload(String name, String email, String password, String phone) {}
    private record LoginPayload(String email, String password) {}
}
