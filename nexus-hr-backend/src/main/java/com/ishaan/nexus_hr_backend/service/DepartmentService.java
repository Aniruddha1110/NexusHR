package com.ishaan.nexus_hr_backend.service;

import com.ishaan.nexus_hr_backend.dto.DepartmentDTO;
import com.ishaan.nexus_hr_backend.entity.Department;
import com.ishaan.nexus_hr_backend.mapper.DepartmentMapper;
import com.ishaan.nexus_hr_backend.repository.DepartmentRepository;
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
public class DepartmentService {

    private final DepartmentRepository departmentRepo;
    private final DepartmentMapper     mapper;

    public List<DepartmentDTO> getAll() {
        log.debug("Fetching all departments");
        List<DepartmentDTO> list = departmentRepo.findAll().stream()
                .map(mapper::toDTO).collect(Collectors.toList());
        log.info("Fetched {} departments", list.size());
        return list;
    }

    public DepartmentDTO getById(Long id) {
        log.debug("Fetching department by id: {}", id);
        return mapper.toDTO(findOrThrow(id));
    }

    public DepartmentDTO create(DepartmentDTO dto) {
        log.info("Creating department: {}", dto.getName());
        Department saved = departmentRepo.save(mapper.toEntity(dto));
        log.info("Department created: {} (id={})", saved.getName(), saved.getId());
        return mapper.toDTO(saved);
    }

    public DepartmentDTO update(Long id, DepartmentDTO dto) {
        log.info("Updating department id={} name={}", id, dto.getName());
        Department existing = findOrThrow(id);
        mapper.updateEntity(existing, dto);
        DepartmentDTO updated = mapper.toDTO(departmentRepo.save(existing));
        log.info("Department updated: {} (id={})", updated.getName(), id);
        return updated;
    }

    public void delete(Long id) {
        log.info("Deleting department id={}", id);
        Department dept = findOrThrow(id);
        departmentRepo.deleteById(id);
        log.info("Department deleted: {} (id={})", dept.getName(), id);
    }

    private Department findOrThrow(Long id) {
        return departmentRepo.findById(id).orElseThrow(() -> {
            log.error("Department not found with id: {}", id);
            return new ResponseStatusException(HttpStatus.NOT_FOUND,
                    "Department not found with id: " + id);
        });
    }
}