package com.ishaan.nexus_hr_backend.controller;

import com.ishaan.nexus_hr_backend.dto.AdminDTO;
import com.ishaan.nexus_hr_backend.dto.ProfileUpdateDTO;
import com.ishaan.nexus_hr_backend.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Base64;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    // ── GET /api/admin/profile ────────────────────────────────
    @GetMapping("/profile")
    public ResponseEntity<AdminDTO> getProfile(Authentication auth) {
        return ResponseEntity.ok(adminService.getProfileByEmail(auth.getName()));
    }

    // ── PUT /api/admin/profile ────────────────────────────────
    @PutMapping("/profile")
    public ResponseEntity<AdminDTO> updateProfile(
            @RequestBody ProfileUpdateDTO dto,
            Authentication auth) {
        return ResponseEntity.ok(adminService.updateProfile(auth.getName(), dto));
    }

    // ── PUT /api/admin/profile/image ──────────────────────────
    // Converts uploaded image to Base64 and stores in DB
    // This way image persists in H2 memory for the whole session
    @PutMapping("/profile/image")
    public ResponseEntity<AdminDTO> uploadImage(
            @RequestParam("image") MultipartFile file,
            Authentication auth) throws IOException {

        byte[] bytes = file.getBytes();
        String mime  = file.getContentType() != null
                ? file.getContentType() : "image/jpeg";
        String base64 = "data:" + mime + ";base64," +
                Base64.getEncoder().encodeToString(bytes);

        return ResponseEntity.ok(adminService.updateImage(auth.getName(), base64));
    }
}