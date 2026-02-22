package com.docsign.controller;

import com.docsign.entity.User;
import com.docsign.repository.UserRepository;
import com.docsign.security.JwtProvider;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtProvider jwtProvider;

    @PostMapping("/signup")
    public ResponseEntity<?> signup(@RequestBody User user) {
        System.out.println("Signup attempt for email: " + user.getEmail());
        if (userRepository.findByEmail(user.getEmail()).isPresent()) {
            System.err.println("Signup failed: Email already in use: " + user.getEmail());
            return ResponseEntity.badRequest().body("Email already in use");
        }
        try {
            user.setPassword(passwordEncoder.encode(user.getPassword()));
            userRepository.save(user);
            System.out.println("Signup successful for: " + user.getEmail());
        } catch (Exception e) {
            System.err.println("Signup error for " + user.getEmail() + ": " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.internalServerError().body("Error saving user: " + e.getMessage());
        }
        return ResponseEntity.ok("User registered successfully");
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest) {
        System.out.println("Login attempt for email: " + loginRequest.getEmail());
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(loginRequest.getEmail(), loginRequest.getPassword())
            );
            System.out.println("Authentication successful for: " + loginRequest.getEmail());
        } catch (Exception e) {
            System.err.println("Authentication failed for " + loginRequest.getEmail() + ": " + e.getMessage());
            return ResponseEntity.status(401).body("Invalid email or password");
        }

        String token = jwtProvider.generateToken(loginRequest.getEmail());
        User user = userRepository.findByEmail(loginRequest.getEmail()).orElseThrow(() -> {
            System.err.println("User not found in database: " + loginRequest.getEmail());
            return new RuntimeException("User not found");
        });
        
        AuthResponse response = new AuthResponse();
        response.setToken(token);
        response.setEmail(loginRequest.getEmail());
        response.setId(user.getId());
        
        return ResponseEntity.ok(response);
    }

    @Data
    public static class LoginRequest {
        private String email;
        private String password;
    }

    @Data
    public static class AuthResponse {
        private String token;
        private String email;
        private String id;
    }
}
