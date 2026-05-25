package com.terrasystem.moiaxcusas.service;

import com.terrasystem.moiaxcusas.dto.auth.*;
import com.terrasystem.moiaxcusas.entity.User;
import com.terrasystem.moiaxcusas.entity.enums.UserRole;
import com.terrasystem.moiaxcusas.exception.BusinessException;
import com.terrasystem.moiaxcusas.repository.UserRepository;
import com.terrasystem.moiaxcusas.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authManager;

    public AuthResponse register(RegisterRequest req) {
        if (userRepository.existsByEmail(req.email())) {
            throw new BusinessException("Email already in use");
        }
        User user = User.builder()
                .name(req.name())
                .email(req.email())
                .passwordHash(passwordEncoder.encode(req.password()))
                .phone(req.phone())
                .role(UserRole.CUSTOMER)
                .build();
        userRepository.save(user);
        String token = jwtUtil.generate(user.getEmail(), user.getRole().name());
        return new AuthResponse(token, user.getEmail(), user.getName(), user.getRole().name(), user.getId().toString());
    }

    public AuthResponse login(LoginRequest req) {
        authManager.authenticate(new UsernamePasswordAuthenticationToken(req.email(), req.password()));
        User user = userRepository.findByEmail(req.email())
                .orElseThrow(() -> new BusinessException("User not found"));
        String token = jwtUtil.generate(user.getEmail(), user.getRole().name());
        return new AuthResponse(token, user.getEmail(), user.getName(), user.getRole().name(), user.getId().toString());
    }

    public AuthResponse me(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new BusinessException("User not found"));
        return new AuthResponse(null, user.getEmail(), user.getName(), user.getRole().name(), user.getId().toString());
    }
}
