package com.ishaan.nexus_hr_backend.controller;

import com.ishaan.nexus_hr_backend.dto.JobLocationDTO;
import com.ishaan.nexus_hr_backend.service.JobLocationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/job-locations")
@RequiredArgsConstructor
public class JobLocationController {

    private final JobLocationService jobLocationService;

    @GetMapping
    public ResponseEntity<List<JobLocationDTO>> getAll() {
        return ResponseEntity.ok(jobLocationService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<JobLocationDTO> getById(@PathVariable Long id) {
        return ResponseEntity.ok(jobLocationService.getById(id));
    }

    @PostMapping
    public ResponseEntity<JobLocationDTO> create(@RequestBody JobLocationDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(jobLocationService.create(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<JobLocationDTO> update(@PathVariable Long id,
                                                 @RequestBody JobLocationDTO dto) {
        return ResponseEntity.ok(jobLocationService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        jobLocationService.delete(id);
        return ResponseEntity.noContent().build();
    }
}