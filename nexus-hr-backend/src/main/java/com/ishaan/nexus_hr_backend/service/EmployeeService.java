package com.ishaan.nexus_hr_backend.service;

import com.ishaan.nexus_hr_backend.dto.EmployeeDTO;
import com.ishaan.nexus_hr_backend.entity.Department;
import com.ishaan.nexus_hr_backend.entity.Employee;
import com.ishaan.nexus_hr_backend.entity.JobLocation;
import com.ishaan.nexus_hr_backend.mapper.EmployeeMapper;
import com.ishaan.nexus_hr_backend.repository.DepartmentRepository;
import com.ishaan.nexus_hr_backend.repository.EmployeeRepository;
import com.ishaan.nexus_hr_backend.repository.JobLocationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmployeeService {

    private final EmployeeRepository    employeeRepo;
    private final DepartmentRepository  departmentRepo;
    private final JobLocationRepository locationRepo;
    private final EmployeeMapper        mapper;

    // @Transactional keeps the Hibernate session open while the mapper
    // accesses lazy-loaded Department and JobLocation fields.
    // Without it, the session closes after findAll() and any lazy proxy
    // access throws LazyInitializationException.

    @Transactional(readOnly = true)
    public List<EmployeeDTO> getAll() {
        log.debug("Fetching all employees");
        List<EmployeeDTO> list = employeeRepo.findAll().stream()
                .map(mapper::toDTO).collect(Collectors.toList());
        log.info("Fetched {} employees", list.size());
        return list;
    }

    @Transactional(readOnly = true)
    public EmployeeDTO getById(Long id) {
        log.debug("Fetching employee by id: {}", id);
        EmployeeDTO dto = mapper.toDTO(findOrThrow(id));
        log.info("Fetched employee: {} (id={})", dto.getName(), id);
        return dto;
    }

    @Transactional
    public EmployeeDTO create(EmployeeDTO dto) {
        log.info("Creating employee: {} <{}>", dto.getName(), dto.getEmail());
        Employee employee = mapper.toEntity(dto);
        applyAssociations(employee, dto);
        EmployeeDTO saved = mapper.toDTO(employeeRepo.save(employee));
        log.info("Employee created successfully: {} (id={})", saved.getName(), saved.getId());
        return saved;
    }

    @Transactional
    public EmployeeDTO update(Long id, EmployeeDTO dto) {
        log.info("Updating employee id={} with name={}", id, dto.getName());
        Employee existing = findOrThrow(id);
        mapper.updateEntity(existing, dto);
        applyAssociations(existing, dto);
        EmployeeDTO updated = mapper.toDTO(employeeRepo.save(existing));
        log.info("Employee updated: {} (id={})", updated.getName(), id);
        return updated;
    }

    @Transactional
    public void delete(Long id) {
        log.info("Deleting employee id={}", id);
        Employee emp = findOrThrow(id);
        employeeRepo.deleteById(id);
        log.info("Employee deleted: {} (id={})", emp.getName(), id);
    }

    private Employee findOrThrow(Long id) {
        return employeeRepo.findById(id).orElseThrow(() -> {
            log.error("Employee not found with id: {}", id);
            return new ResponseStatusException(HttpStatus.NOT_FOUND,
                    "Employee not found with id: " + id);
        });
    }

    private void applyAssociations(Employee employee, EmployeeDTO dto) {
        Department dept = dto.getDepartmentId() != null
                ? departmentRepo.findById(dto.getDepartmentId()).orElse(null) : null;
        JobLocation loc = dto.getJobLocationId() != null
                ? locationRepo.findById(dto.getJobLocationId()).orElse(null) : null;
        if (dept == null && dto.getDepartmentId() != null)
            log.warn("Department not found for id: {}", dto.getDepartmentId());
        if (loc == null && dto.getJobLocationId() != null)
            log.warn("Job location not found for id: {}", dto.getJobLocationId());
        mapper.applyAssociations(employee, dept, loc);
    }
}