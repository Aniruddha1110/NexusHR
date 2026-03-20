package com.ishaan.nexus_hr_backend.service;

import com.ishaan.nexus_hr_backend.config.JwtUtil;
import com.ishaan.nexus_hr_backend.dto.AuthDTO.*;
import com.ishaan.nexus_hr_backend.entity.User;
import com.ishaan.nexus_hr_backend.repository.AdminRepository;
import com.ishaan.nexus_hr_backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository  userRepo;
    private final AdminRepository adminRepo;
    private final PasswordEncoder encoder;
    private final JwtUtil         jwtUtil;

    public AuthResponse register(RegisterRequest req) {
        log.info("Registration attempt for email: {}", req.getEmail());

        if (userRepo.existsByEmail(req.getEmail())) {
            log.warn("Registration failed — email already exists: {}", req.getEmail());
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Email already registered: " + req.getEmail());
        }

        User user = User.builder()
                .name(req.getName())
                .email(req.getEmail())
                .password(encoder.encode(req.getPassword()))
                .role("USER")
                .build();
        userRepo.save(user);

        log.info("User registered successfully: {} <{}>", req.getName(), req.getEmail());

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole());
        return AuthResponse.builder()
                .token(token)
                .role(user.getRole())
                .name(user.getName())
                .email(user.getEmail())
                .build();
    }

    public AuthResponse login(LoginRequest req) {
        log.info("Login attempt for email: {}", req.getEmail());

        return userRepo.findByEmail(req.getEmail())
                .filter(u -> encoder.matches(req.getPassword(), u.getPassword()))
                .map(u -> {
                    log.info("Login successful for user: {} <{}>", u.getName(), u.getEmail());
                    return AuthResponse.builder()
                            .token(jwtUtil.generateToken(u.getEmail(), u.getRole()))
                            .role(u.getRole())
                            .name(u.getName())
                            .email(u.getEmail())
                            .build();
                })
                .orElseThrow(() -> {
                    log.warn("Login failed — invalid credentials for email: {}", req.getEmail());
                    return new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                            "Invalid email or password");
                });
    }

    public AuthResponse adminLogin(LoginRequest req) {
        log.info("Admin login attempt for email: {}", req.getEmail());

        return adminRepo.findByEmail(req.getEmail())
                .filter(a -> encoder.matches(req.getPassword(), a.getPassword()))
                .map(a -> {
                    log.info("Admin login successful: {} <{}>", a.getName(), a.getEmail());
                    return AuthResponse.builder()
                            .token(jwtUtil.generateToken(a.getEmail(), a.getRole()))
                            .role(a.getRole())
                            .name(a.getName())
                            .email(a.getEmail())
                            .build();
                })
                .orElseThrow(() -> {
                    log.warn("Admin login failed — invalid credentials for email: {}", req.getEmail());
                    return new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                            "Invalid admin credentials");
                });
    }
}