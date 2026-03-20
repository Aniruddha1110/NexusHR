package com.ishaan.nexus_hr_backend.mapper;

import com.ishaan.nexus_hr_backend.dto.ClientDTO;
import com.ishaan.nexus_hr_backend.entity.Client;
import org.springframework.stereotype.Component;

@Component
public class ClientMapper {

    public ClientDTO toDTO(Client client) {
        if (client == null) return null;
        return ClientDTO.builder()
                .id(client.getId())
                .name(client.getName())
                .company(client.getCompany())
                .email(client.getEmail())
                .phone(client.getPhone())
                .build();
    }

    public Client toEntity(ClientDTO dto) {
        if (dto == null) return null;
        Client client = new Client();
        client.setName(dto.getName());
        client.setCompany(dto.getCompany());
        client.setEmail(dto.getEmail());
        client.setPhone(dto.getPhone());
        return client;
    }

    public void updateEntity(Client existing, ClientDTO dto) {
        existing.setName(dto.getName());
        existing.setCompany(dto.getCompany());
        existing.setEmail(dto.getEmail());
        existing.setPhone(dto.getPhone());
    }
}