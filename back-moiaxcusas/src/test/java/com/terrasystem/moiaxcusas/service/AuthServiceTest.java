package com.terrasystem.moiaxcusas.service;

import com.terrasystem.moiaxcusas.dto.auth.AuthResponse;
import com.terrasystem.moiaxcusas.dto.auth.LoginRequest;
import com.terrasystem.moiaxcusas.dto.auth.RegisterRequest;
import com.terrasystem.moiaxcusas.entity.User;
import com.terrasystem.moiaxcusas.entity.enums.UserRole;
import com.terrasystem.moiaxcusas.exception.BusinessException;
import com.terrasystem.moiaxcusas.repository.UserRepository;
import com.terrasystem.moiaxcusas.security.JwtUtil;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private JwtUtil jwtUtil;
    @Mock private AuthenticationManager authManager;

    @InjectMocks
    private AuthService authService;

    @Test
    void registerCreatesCustomerAndReturnsToken() {
        RegisterRequest req = new RegisterRequest("Jane Doe", "jane@example.com", "password123", null);
        when(userRepository.existsByEmail(req.email())).thenReturn(false);
        when(passwordEncoder.encode(req.password())).thenReturn("hashed");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(UUID.randomUUID());
            return u;
        });
        when(jwtUtil.generate(req.email(), "CUSTOMER")).thenReturn("jwt-token");

        AuthResponse response = authService.register(req);

        assertThat(response.token()).isEqualTo("jwt-token");
        assertThat(response.email()).isEqualTo("jane@example.com");
        assertThat(response.role()).isEqualTo("CUSTOMER");
    }

    @Test
    void registerWithExistingEmailThrows() {
        RegisterRequest req = new RegisterRequest("Jane Doe", "jane@example.com", "password123", null);
        when(userRepository.existsByEmail(req.email())).thenReturn(true);

        assertThatThrownBy(() -> authService.register(req))
                .isInstanceOf(BusinessException.class);

        verify(userRepository, never()).save(any());
    }

    @Test
    void loginReturnsTokenForExistingUser() {
        LoginRequest req = new LoginRequest("jane@example.com", "password123");
        User user = User.builder().id(UUID.randomUUID()).name("Jane Doe").email("jane@example.com")
                .passwordHash("hashed").role(UserRole.CUSTOMER).build();
        when(userRepository.findByEmail(req.email())).thenReturn(Optional.of(user));
        when(jwtUtil.generate("jane@example.com", "CUSTOMER")).thenReturn("jwt-token");

        AuthResponse response = authService.login(req);

        assertThat(response.token()).isEqualTo("jwt-token");
        verify(authManager).authenticate(any());
    }
}
