package com.hercycle.service;

import com.hercycle.dto.*;
import com.hercycle.entity.AuthProvider;
import com.hercycle.entity.User;
import com.hercycle.exception.BadRequestException;
import com.hercycle.exception.ResourceNotFoundException;
import com.hercycle.repository.UserRepository;
import com.hercycle.security.JwtTokenProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final AuthenticationManager authenticationManager;
    private final String googleClientId;
    private final RestClient restClient;
    private final ActivityLogService activityLogService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtTokenProvider jwtTokenProvider,
            AuthenticationManager authenticationManager,
            ActivityLogService activityLogService,
            @Value("${app.google.client-id}") String googleClientId) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenProvider = jwtTokenProvider;
        this.authenticationManager = authenticationManager;
        this.activityLogService = activityLogService;
        this.googleClientId = googleClientId;
        this.restClient = RestClient.create();
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (!request.password().equals(request.confirmPassword())) {
            throw new BadRequestException("Password and confirm password do not match");
        }
        if (userRepository.existsByEmailIgnoreCase(request.email())) {
            throw new BadRequestException("An account with this email already exists");
        }

        User user = new User();
        user.setFullName(request.fullName().trim());
        user.setEmail(request.email().trim().toLowerCase());
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setAuthProvider(AuthProvider.LOCAL);

        user = userRepository.save(user);
        activityLogService.log(user, "REGISTER", "Created a new HerCycle account");
        String token = jwtTokenProvider.generateToken(user.getId(), user.getEmail());
        return new AuthResponse(token, "Bearer", toProfileDto(user));
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.email().trim().toLowerCase(),
                        request.password()
                )
        );

        User user = userRepository.findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        activityLogService.log(user, "LOGIN", "Logged in with email & password");
        String token = jwtTokenProvider.generateToken(user.getId(), user.getEmail());
        return new AuthResponse(token, "Bearer", toProfileDto(user));
    }

    @Transactional
    public AuthResponse loginWithGoogle(GoogleAuthRequest request) {
        Map<String, Object> tokenInfo;
        try {
            tokenInfo = restClient.get()
                    .uri("https://oauth2.googleapis.com/tokeninfo?id_token={idToken}", request.idToken())
                    .retrieve()
                    .body(new ParameterizedTypeReference<>() {});
        } catch (Exception ex) {
            throw new BadRequestException("Invalid or expired Google ID token");
        }

        if (tokenInfo == null || tokenInfo.get("email") == null) {
            throw new BadRequestException("Unable to verify Google account details");
        }

        String aud = String.valueOf(tokenInfo.getOrDefault("aud", ""));
        if (googleClientId != null && !googleClientId.isBlank() && !"YOUR_GOOGLE_CLIENT_ID".equals(googleClientId)) {
            if (!googleClientId.equals(aud)) {
                throw new BadRequestException("Google token audience mismatch");
            }
        }

        String email = String.valueOf(tokenInfo.get("email")).toLowerCase();
        String name = tokenInfo.get("name") != null ? String.valueOf(tokenInfo.get("name")) : email;
        String sub = tokenInfo.get("sub") != null ? String.valueOf(tokenInfo.get("sub")) : null;
        String picture = tokenInfo.get("picture") != null ? String.valueOf(tokenInfo.get("picture")) : null;

        User user = userRepository.findByEmailIgnoreCase(email).orElseGet(() -> {
            User created = new User();
            created.setEmail(email);
            created.setFullName(name);
            created.setAuthProvider(AuthProvider.GOOGLE);
            return created;
        });

        if (sub != null) {
            user.setGoogleId(sub);
        }
        if (picture != null) {
            user.setAvatarUrl(picture);
        }
        user = userRepository.save(user);
        activityLogService.log(user, "GOOGLE_LOGIN", "Signed in with Google");

        String jwt = jwtTokenProvider.generateToken(user.getId(), user.getEmail());
        return new AuthResponse(jwt, "Bearer", toProfileDto(user));
    }

    @Transactional
    public Map<String, String> forgotPassword(ForgotPasswordRequest request) {
        User user = userRepository.findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(() -> new ResourceNotFoundException("No account found with that email address"));

        String resetToken = UUID.randomUUID().toString();
        user.setResetToken(resetToken);
        user.setResetTokenExpiry(LocalDateTime.now().plusMinutes(30));
        userRepository.save(user);

        return Map.of(
                "message", "Password reset token generated. Use it within 30 minutes to reset your password.",
                "resetToken", resetToken
        );
    }

    @Transactional
    public Map<String, String> resetPassword(ResetPasswordRequest request) {
        if (!request.newPassword().equals(request.confirmPassword())) {
            throw new BadRequestException("New password and confirm password do not match");
        }

        User user = userRepository.findByResetToken(request.token())
                .orElseThrow(() -> new BadRequestException("Invalid password reset token"));

        if (user.getResetTokenExpiry() == null || user.getResetTokenExpiry().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Password reset token has expired");
        }

        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        user.setResetToken(null);
        user.setResetTokenExpiry(null);
        userRepository.save(user);
        activityLogService.log(user, "PASSWORD_RESET", "Reset account password");

        return Map.of("message", "Password has been reset successfully. You can now log in.");
    }

    public UserProfileDto getProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return toProfileDto(user);
    }

    @Transactional
    public UserProfileDto updateProfile(Long userId, UpdateProfileRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        user.setFullName(request.fullName().trim());
        if (request.defaultCycleLength() != null) {
            user.setDefaultCycleLength(request.defaultCycleLength());
        }
        if (request.defaultPeriodLength() != null) {
            user.setDefaultPeriodLength(request.defaultPeriodLength());
        }
        user.setDateOfBirth(request.dateOfBirth());

        user = userRepository.save(user);
        activityLogService.log(user, "PROFILE_UPDATED", "Updated profile preferences");
        return toProfileDto(user);
    }

    @Transactional
    public Map<String, String> changePassword(Long userId, ChangePasswordRequest request) {
        if (!request.newPassword().equals(request.confirmPassword())) {
            throw new BadRequestException("New password and confirm password do not match");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (user.getPasswordHash() != null && !user.getPasswordHash().isBlank()) {
            if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
                throw new BadRequestException("Current password is incorrect");
            }
        }

        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
        activityLogService.log(user, "PASSWORD_CHANGE", "Updated account password");

        return Map.of("message", "Password updated successfully");
    }

    public void recordLogout(Long userId) {
        if (userId == null) return;
        userRepository.findById(userId)
                .ifPresent(u -> activityLogService.log(u, "LOGOUT", "Logged out of HerCycle"));
    }

    public static UserProfileDto toProfileDto(User user) {
        return new UserProfileDto(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getAuthProvider(),
                user.getAvatarUrl(),
                user.getDefaultCycleLength(),
                user.getDefaultPeriodLength(),
                user.getDateOfBirth(),
                user.getCreatedAt()
        );
    }
}
