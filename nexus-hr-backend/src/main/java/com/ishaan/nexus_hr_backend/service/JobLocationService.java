package com.ishaan.nexus_hr_backend.service;

import com.ishaan.nexus_hr_backend.dto.JobLocationDTO;
import com.ishaan.nexus_hr_backend.entity.JobLocation;
import com.ishaan.nexus_hr_backend.mapper.JobLocationMapper;
import com.ishaan.nexus_hr_backend.repository.JobLocationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class JobLocationService {

    private final JobLocationRepository locationRepo;
    private final JobLocationMapper     mapper;

    public List<JobLocationDTO> getAll() {
        log.debug("Fetching all job locations");
        List<JobLocationDTO> list = locationRepo.findAll().stream()
                .map(mapper::toDTO).collect(Collectors.toList());
        log.info("Fetched {} job locations", list.size());
        return list;
    }

    public JobLocationDTO getById(Long id) {
        log.debug("Fetching job location by id: {}", id);
        return mapper.toDTO(findOrThrow(id));
    }

    public JobLocationDTO create(JobLocationDTO dto) {
        log.info("Creating job location: {} — {}, {}", dto.getName(), dto.getCity(), dto.getCountry());
        JobLocation saved = locationRepo.save(mapper.toEntity(dto));
        log.info("Job location created: {} (id={})", saved.getName(), saved.getId());
        return mapper.toDTO(saved);
    }

    public JobLocationDTO update(Long id, JobLocationDTO dto) {
        log.info("Updating job location id={}", id);
        JobLocation existing = findOrThrow(id);
        mapper.updateEntity(existing, dto);
        JobLocationDTO updated = mapper.toDTO(locationRepo.save(existing));
        log.info("Job location updated: {} (id={})", updated.getName(), id);
        return updated;
    }

    public void delete(Long id) {
        log.info("Deleting job location id={}", id);
        JobLocation loc = findOrThrow(id);
        locationRepo.deleteById(id);
        log.info("Job location deleted: {} (id={})", loc.getName(), id);
    }

    private JobLocation findOrThrow(Long id) {
        return locationRepo.findById(id).orElseThrow(() -> {
            log.error("Job location not found with id: {}", id);
            return new ResponseStatusException(HttpStatus.NOT_FOUND,
                    "Job location not found with id: " + id);
        });
    }
}