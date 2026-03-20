package com.ishaan.nexus_hr_backend.controller;

import com.ishaan.nexus_hr_backend.dto.ProfileUpdateDTO;
import com.ishaan.nexus_hr_backend.dto.UserDTO;
import com.ishaan.nexus_hr_backend.service.UserService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    // ── USER routes (/api/user/**) ────────────────────────────

    @GetMapping("/api/user/profile")
    public ResponseEntity<UserDTO> getProfile(Authentication auth) {
        return ResponseEntity.ok(userService.getProfileByEmail(auth.getName()));
    }

    @PutMapping("/api/user/profile")
    public ResponseEntity<UserDTO> updateProfile(
            @RequestBody ProfileUpdateDTO dto,
            Authentication auth) {
        return ResponseEntity.ok(userService.updateProfile(auth.getName(), dto));
    }

    // ── ADMIN routes (/api/admin/users/**) ────────────────────
    // These are automatically protected by SecurityConfig (ADMIN role only)

    @GetMapping("/api/admin/users")
    public ResponseEntity<List<UserDTO>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @DeleteMapping("/api/admin/users/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/api/admin/users/{id}/reset-password")
    public ResponseEntity<Map<String, String>> resetPassword(
            @PathVariable Long id,
            @RequestBody ResetPasswordRequest req) {
        userService.resetPassword(id, req.getNewPassword());
        return ResponseEntity.ok(Map.of("message", "Password reset successfully"));
    }

    @Data
    static class ResetPasswordRequest {
        private String newPassword;
    }
}