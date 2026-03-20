package com.ishaan.nexus_hr_backend.repository;

import com.ishaan.nexus_hr_backend.entity.JobLocation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface JobLocationRepository extends JpaRepository<JobLocation, Long> {
}