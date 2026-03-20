package com.ishaan.nexus_hr_backend.mapper;

import com.ishaan.nexus_hr_backend.dto.JobLocationDTO;
import com.ishaan.nexus_hr_backend.entity.JobLocation;
import org.springframework.stereotype.Component;

@Component
public class JobLocationMapper {

    public JobLocationDTO toDTO(JobLocation jobLocation) {
        if (jobLocation == null) return null;
        return JobLocationDTO.builder()
                .id(jobLocation.getId())
                .name(jobLocation.getName())
                .city(jobLocation.getCity())
                .country(jobLocation.getCountry())
                .type(jobLocation.getType())
                .build();
    }

    public JobLocation toEntity(JobLocationDTO dto) {
        if (dto == null) return null;
        JobLocation jobLocation = new JobLocation();
        jobLocation.setName(dto.getName());
        jobLocation.setCity(dto.getCity());
        jobLocation.setCountry(dto.getCountry());
        jobLocation.setType(dto.getType());
        return jobLocation;
    }

    public void updateEntity(JobLocation existing, JobLocationDTO dto) {
        existing.setName(dto.getName());
        existing.setCity(dto.getCity());
        existing.setCountry(dto.getCountry());
        existing.setType(dto.getType());
    }
}