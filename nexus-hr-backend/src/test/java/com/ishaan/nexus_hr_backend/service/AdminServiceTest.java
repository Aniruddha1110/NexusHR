package com.ishaan.nexus_hr_backend.service;

import com.ishaan.nexus_hr_backend.dto.AdminDTO;
import com.ishaan.nexus_hr_backend.dto.ProfileUpdateDTO;
import com.ishaan.nexus_hr_backend.entity.Admin;
import com.ishaan.nexus_hr_backend.mapper.AdminMapper;
import com.ishaan.nexus_hr_backend.repository.AdminRepository;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("AdminService Tests")
public class AdminServiceTest {

    @Mock private AdminRepository adminRepo;
    @Mock private AdminMapper     mapper;
    @Mock private PasswordEncoder encoder;

    @InjectMocks
    private AdminService adminService;

    private Admin    testAdmin;
    private AdminDTO testAdminDTO;

    @BeforeEach
    void setUp() {
        testAdmin = Admin.builder()
                .id(1L).name("Aniruddha Dutta")
                .email("aniruddha@nexushr.admin.co.in")
                .password("$2a$hashed_admin")
                .role("ADMIN")
                .build();

        testAdminDTO = AdminDTO.builder()
                .id(1L).name("Aniruddha Dutta")
                .email("aniruddha@nexushr.admin.co.in")
                .role("ADMIN")
                .build();
    }

    @Test
    @DisplayName("✅ getProfileByEmail() — returns admin profile")
    void getProfile_success() {
        when(adminRepo.findByEmail("aniruddha@nexushr.admin.co.in"))
                .thenReturn(Optional.of(testAdmin));
        when(mapper.toDTO(testAdmin)).thenReturn(testAdminDTO);

        AdminDTO result = adminService.getProfileByEmail("aniruddha@nexushr.admin.co.in");

        assertThat(result.getName()).isEqualTo("Aniruddha Dutta");
        assertThat(result.getRole()).isEqualTo("ADMIN");
    }

    @Test
    @DisplayName("❌ getProfileByEmail() — throws NOT_FOUND for unknown email")
    void getProfile_notFound() {
        when(adminRepo.findByEmail("unknown@admin.co.in"))
                .thenReturn(Optional.empty());

        assertThatThrownBy(() ->
                adminService.getProfileByEmail("unknown@admin.co.in"))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Admin not found");
    }

    @Nested
    @DisplayName("updateProfile()")
    class UpdateProfileTests {

        @Test
        @DisplayName("✅ Should update admin name successfully")
        void updateProfile_nameChange_success() {
            ProfileUpdateDTO dto = new ProfileUpdateDTO();
            dto.setName("Aniruddha Kumar");
            dto.setEmail("aniruddha@nexushr.admin.co.in");
            dto.setCurrentPassword("admin123");

            AdminDTO updatedDTO = AdminDTO.builder()
                    .id(1L).name("Aniruddha Kumar")
                    .email("aniruddha@nexushr.admin.co.in").role("ADMIN").build();

            when(adminRepo.findByEmail("aniruddha@nexushr.admin.co.in"))
                    .thenReturn(Optional.of(testAdmin));
            when(encoder.matches("admin123", testAdmin.getPassword()))
                    .thenReturn(true);
            when(adminRepo.save(testAdmin)).thenReturn(testAdmin);
            when(mapper.toDTO(testAdmin)).thenReturn(updatedDTO);

            AdminDTO result = adminService.updateProfile(
                    "aniruddha@nexushr.admin.co.in", dto);

            assertThat(result.getName()).isEqualTo("Aniruddha Kumar");
        }

        @Test
        @DisplayName("❌ Should throw UNAUTHORIZED for wrong current password")
        void updateProfile_wrongPassword() {
            ProfileUpdateDTO dto = new ProfileUpdateDTO();
            dto.setName("New Name");
            dto.setCurrentPassword("wrongpass");

            when(adminRepo.findByEmail("aniruddha@nexushr.admin.co.in"))
                    .thenReturn(Optional.of(testAdmin));
            when(encoder.matches("wrongpass", testAdmin.getPassword()))
                    .thenReturn(false);

            assertThatThrownBy(() ->
                    adminService.updateProfile("aniruddha@nexushr.admin.co.in", dto))
                    .isInstanceOf(ResponseStatusException.class)
                    .hasMessageContaining("Current password is incorrect");

            verify(adminRepo, never()).save(any());
        }

        @Test
        @DisplayName("❌ Should throw CONFLICT when new email already in use")
        void updateProfile_emailConflict() {
            ProfileUpdateDTO dto = new ProfileUpdateDTO();
            dto.setName("Aniruddha Dutta");
            dto.setEmail("anuskaa@nexushr.admin.co.in");
            dto.setCurrentPassword("admin123");

            when(adminRepo.findByEmail("aniruddha@nexushr.admin.co.in"))
                    .thenReturn(Optional.of(testAdmin));
            when(encoder.matches("admin123", testAdmin.getPassword()))
                    .thenReturn(true);
            when(adminRepo.findByEmail("anuskaa@nexushr.admin.co.in"))
                    .thenReturn(Optional.of(Admin.builder().build()));

            assertThatThrownBy(() ->
                    adminService.updateProfile("aniruddha@nexushr.admin.co.in", dto))
                    .isInstanceOf(ResponseStatusException.class)
                    .hasMessageContaining("Email already in use");
        }
    }

    @Test
    @DisplayName("✅ updateImage() — stores Base64 image string")
    void updateImage_success() {
        String base64 = "data:image/jpeg;base64,/9j/4AAQSkZJRgAB...";

        AdminDTO dtoWithImage = AdminDTO.builder()
                .id(1L).name("Aniruddha Dutta")
                .email("aniruddha@nexushr.admin.co.in")
                .role("ADMIN").imageBase64(base64).build();

        when(adminRepo.findByEmail("aniruddha@nexushr.admin.co.in"))
                .thenReturn(Optional.of(testAdmin));
        when(adminRepo.save(testAdmin)).thenReturn(testAdmin);
        when(mapper.toDTO(testAdmin)).thenReturn(dtoWithImage);

        AdminDTO result = adminService.updateImage(
                "aniruddha@nexushr.admin.co.in", base64);

        assertThat(result.getImageBase64()).isEqualTo(base64);
        verify(adminRepo).save(testAdmin);
    }
}