package com.ishaan.nexus_hr_backend.service;

import com.ishaan.nexus_hr_backend.dto.ClientDTO;
import com.ishaan.nexus_hr_backend.entity.Client;
import com.ishaan.nexus_hr_backend.mapper.ClientMapper;
import com.ishaan.nexus_hr_backend.repository.ClientRepository;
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
public class ClientService {

    private final ClientRepository clientRepo;
    private final ClientMapper     mapper;

    public List<ClientDTO> getAll() {
        log.debug("Fetching all clients");
        List<ClientDTO> list = clientRepo.findAll().stream()
                .map(mapper::toDTO).collect(Collectors.toList());
        log.info("Fetched {} clients", list.size());
        return list;
    }

    public ClientDTO getById(Long id) {
        log.debug("Fetching client by id: {}", id);
        return mapper.toDTO(findOrThrow(id));
    }

    public ClientDTO create(ClientDTO dto) {
        log.info("Creating client: {} — {}", dto.getName(), dto.getCompany());
        Client saved = clientRepo.save(mapper.toEntity(dto));
        log.info("Client created: {} (id={})", saved.getName(), saved.getId());
        return mapper.toDTO(saved);
    }

    public ClientDTO update(Long id, ClientDTO dto) {
        log.info("Updating client id={}", id);
        Client existing = findOrThrow(id);
        mapper.updateEntity(existing, dto);
        ClientDTO updated = mapper.toDTO(clientRepo.save(existing));
        log.info("Client updated: {} (id={})", updated.getName(), id);
        return updated;
    }

    public void delete(Long id) {
        log.info("Deleting client id={}", id);
        Client client = findOrThrow(id);
        clientRepo.deleteById(id);
        log.info("Client deleted: {} (id={})", client.getName(), id);
    }

    private Client findOrThrow(Long id) {
        return clientRepo.findById(id).orElseThrow(() -> {
            log.error("Client not found with id: {}", id);
            return new ResponseStatusException(HttpStatus.NOT_FOUND,
                    "Client not found with id: " + id);
        });
    }
}