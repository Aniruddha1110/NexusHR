package com.ishaan.nexus_hr_backend.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "job_locations")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class JobLocation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    private String city;
    private String country;

    @Column(nullable = false)
    @Builder.Default
    private String type = "OFFICE"; // OFFICE | REMOTE | HYBRID
}