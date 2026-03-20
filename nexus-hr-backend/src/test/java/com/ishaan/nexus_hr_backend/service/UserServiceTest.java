package com.ishaan.nexus_hr_backend.service;

import com.ishaan.nexus_hr_backend.dto.ProfileUpdateDTO;
import com.ishaan.nexus_hr_backend.dto.UserDTO;
import com.ishaan.nexus_hr_backend.entity.User;
import com.ishaan.nexus_hr_backend.mapper.UserMapper;
import com.ishaan.nexus_hr_backend.repository.UserRepository;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("UserService Tests")
public class UserServiceTest {

    @Mock private UserRepository  userRepo;
    @Mock private UserMapper      mapper;
    @Mock private PasswordEncoder encoder;

    @InjectMocks
    private UserService userService;

    private User    testUser;
    private UserDTO testUserDTO;

    @BeforeEach
    void setUp() {
        testUser = User.builder()
                .id(1L).name("Alice Johnson")
                .email("alice@nexushr.co.in")
                .password("$2a$hashed")
                .role("USER").build();

        testUserDTO = UserDTO.builder()
                .id(1L).name("Alice Johnson")
                .email("alice@nexushr.co.in")
                .role("USER").build();
    }

    // ══════════════════════════════════════════════════════════
    // GET PROFILE TESTS
    // ══════════════════════════════════════════════════════════

    @Test
    @DisplayName("✅ getProfileByEmail() — returns profile for valid email")
    void getProfile_success() {
        when(userRepo.findByEmail("alice@nexushr.co.in"))
                .thenReturn(Optional.of(testUser));
        when(mapper.toDTO(testUser)).thenReturn(testUserDTO);

        UserDTO result = userService.getProfileByEmail("alice@nexushr.co.in");

        assertThat(result.getName()).isEqualTo("Alice Johnson");
        assertThat(result.getRole()).isEqualTo("USER");
    }

    @Test
    @DisplayName("❌ getProfileByEmail() — throws NOT_FOUND for unknown email")
    void getProfile_notFound() {
        when(userRepo.findByEmail("unknown@nexushr.co.in"))
                .thenReturn(Optional.empty());

        assertThatThrownBy(() -> userService.getProfileByEmail("unknown@nexushr.co.in"))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("User not found");
    }

    // ══════════════════════════════════════════════════════════
    // UPDATE PROFILE TESTS
    // ══════════════════════════════════════════════════════════

    @Nested
    @DisplayName("updateProfile()")
    class UpdateProfileTests {

        @Test
        @DisplayName("✅ Should update name successfully")
        void updateProfile_nameChange_success() {
            ProfileUpdateDTO dto = new ProfileUpdateDTO();
            dto.setName("Alice Smith");
            dto.setEmail("alice@nexushr.co.in");
            dto.setCurrentPassword("user123");

            UserDTO updatedDTO = UserDTO.builder()
                    .id(1L).name("Alice Smith")
                    .email("alice@nexushr.co.in").role("USER").build();

            when(userRepo.findByEmail("alice@nexushr.co.in"))
                    .thenReturn(Optional.of(testUser));
            when(encoder.matches("user123", testUser.getPassword()))
                    .thenReturn(true);
            when(userRepo.save(testUser)).thenReturn(testUser);
            when(mapper.toDTO(testUser)).thenReturn(updatedDTO);

            UserDTO result = userService.updateProfile("alice@nexushr.co.in", dto);

            assertThat(result.getName()).isEqualTo("Alice Smith");
        }

        @Test
        @DisplayName("✅ Should update password successfully")
        void updateProfile_passwordChange_success() {
            ProfileUpdateDTO dto = new ProfileUpdateDTO();
            dto.setName("Alice Johnson");
            dto.setEmail("alice@nexushr.co.in");
            dto.setCurrentPassword("user123");
            dto.setNewPassword("newpassword456");

            when(userRepo.findByEmail("alice@nexushr.co.in"))
                    .thenReturn(Optional.of(testUser));
            when(encoder.matches("user123", testUser.getPassword()))
                    .thenReturn(true);
            when(encoder.encode("newpassword456")).thenReturn("$2a$new_hash");
            when(userRepo.save(testUser)).thenReturn(testUser);
            when(mapper.toDTO(testUser)).thenReturn(testUserDTO);

            UserDTO result = userService.updateProfile("alice@nexushr.co.in", dto);

            assertThat(result).isNotNull();
            verify(encoder).encode("newpassword456");
        }

        @Test
        @DisplayName("❌ Should throw UNAUTHORIZED when current password is wrong")
        void updateProfile_wrongCurrentPassword() {
            ProfileUpdateDTO dto = new ProfileUpdateDTO();
            dto.setName("Alice Johnson");
            dto.setCurrentPassword("wrongpassword");

            when(userRepo.findByEmail("alice@nexushr.co.in"))
                    .thenReturn(Optional.of(testUser));
            when(encoder.matches("wrongpassword", testUser.getPassword()))
                    .thenReturn(false);

            assertThatThrownBy(() ->
                    userService.updateProfile("alice@nexushr.co.in", dto))
                    .isInstanceOf(ResponseStatusException.class)
                    .hasMessageContaining("Current password is incorrect");

            verify(userRepo, never()).save(any());
        }

        @Test
        @DisplayName("❌ Should throw CONFLICT when new email already in use")
        void updateProfile_emailAlreadyInUse() {
            ProfileUpdateDTO dto = new ProfileUpdateDTO();
            dto.setName("Alice Johnson");
            dto.setEmail("bob@nexushr.co.in");
            dto.setCurrentPassword("user123");

            when(userRepo.findByEmail("alice@nexushr.co.in"))
                    .thenReturn(Optional.of(testUser));
            when(encoder.matches("user123", testUser.getPassword()))
                    .thenReturn(true);
            when(userRepo.existsByEmail("bob@nexushr.co.in"))
                    .thenReturn(true);

            assertThatThrownBy(() ->
                    userService.updateProfile("alice@nexushr.co.in", dto))
                    .isInstanceOf(ResponseStatusException.class)
                    .hasMessageContaining("Email already in use");
        }
    }

    // ══════════════════════════════════════════════════════════
    // ADMIN USER MANAGEMENT TESTS
    // ══════════════════════════════════════════════════════════

    @Nested
    @DisplayName("Admin user management")
    class AdminUserTests {

        @Test
        @DisplayName("✅ getAllUsers() — returns all users")
        void getAllUsers_success() {
            when(userRepo.findAll()).thenReturn(List.of(testUser));
            when(mapper.toDTO(testUser)).thenReturn(testUserDTO);

            List<UserDTO> result = userService.getAllUsers();

            assertThat(result).hasSize(1);
            assertThat(result.get(0).getEmail()).isEqualTo("alice@nexushr.co.in");
        }

        @Test
        @DisplayName("✅ deleteUser() — deletes user by id")
        void deleteUser_success() {
            when(userRepo.existsById(1L)).thenReturn(true);

            assertThatCode(() -> userService.deleteUser(1L))
                    .doesNotThrowAnyException();

            verify(userRepo).deleteById(1L);
        }

        @Test
        @DisplayName("❌ deleteUser() — throws NOT_FOUND for missing id")
        void deleteUser_notFound() {
            when(userRepo.existsById(99L)).thenReturn(false);

            assertThatThrownBy(() -> userService.deleteUser(99L))
                    .isInstanceOf(ResponseStatusException.class)
                    .hasMessageContaining("User not found with id: 99");
        }

        @Test
        @DisplayName("✅ resetPassword() — resets user password successfully")
        void resetPassword_success() {
            when(userRepo.findById(1L)).thenReturn(Optional.of(testUser));
            when(encoder.encode("newpass123")).thenReturn("$2a$new");

            assertThatCode(() -> userService.resetPassword(1L, "newpass123"))
                    .doesNotThrowAnyException();

            verify(encoder).encode("newpass123");
            verify(userRepo).save(testUser);
        }

        @Test
        @DisplayName("❌ resetPassword() — throws NOT_FOUND for missing user")
        void resetPassword_userNotFound() {
            when(userRepo.findById(99L)).thenReturn(Optional.empty());

            assertThatThrownBy(() -> userService.resetPassword(99L, "newpass"))
                    .isInstanceOf(ResponseStatusException.class)
                    .hasMessageContaining("User not found with id: 99");
        }
    }
}