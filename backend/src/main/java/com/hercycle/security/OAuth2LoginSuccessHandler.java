package com.hercycle.security;

import com.hercycle.entity.AuthProvider;
import com.hercycle.entity.User;
import com.hercycle.repository.UserRepository;
import com.hercycle.service.ActivityLogService;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

import java.io.IOException;

@Component
public class OAuth2LoginSuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    private final UserRepository userRepository;
    private final JwtTokenProvider jwtTokenProvider;
    private final ActivityLogService activityLogService;
    private final String frontendUrl;

    public OAuth2LoginSuccessHandler(
            UserRepository userRepository,
            JwtTokenProvider jwtTokenProvider,
            ActivityLogService activityLogService,
            @Value("${app.frontend.url}") String frontendUrl) {
        this.userRepository = userRepository;
        this.jwtTokenProvider = jwtTokenProvider;
        this.activityLogService = activityLogService;
        this.frontendUrl = frontendUrl;
    }

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request,
                                        HttpServletResponse response,
                                        Authentication authentication) throws IOException, ServletException {
        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();
        String email = oAuth2User.getAttribute("email");
        String name = oAuth2User.getAttribute("name");
        String googleId = oAuth2User.getAttribute("sub");
        String picture = oAuth2User.getAttribute("picture");

        User user = userRepository.findByEmailIgnoreCase(email).orElseGet(() -> {
            User created = new User();
            created.setEmail(email);
            created.setFullName(name != null ? name : email);
            created.setAuthProvider(AuthProvider.GOOGLE);
            return created;
        });

        user.setGoogleId(googleId);
        if (picture != null) {
            user.setAvatarUrl(picture);
        }
        if (user.getFullName() == null && name != null) {
            user.setFullName(name);
        }
        user = userRepository.save(user);
        activityLogService.log(user, "GOOGLE_LOGIN", "Signed in via Google OAuth2");

        String jwt = jwtTokenProvider.generateToken(user.getId(), user.getEmail());
        String targetUrl = UriComponentsBuilder.fromUriString(frontendUrl + "/oauth2/callback")
                .queryParam("token", jwt)
                .build().toUriString();

        getRedirectStrategy().sendRedirect(request, response, targetUrl);
    }
}
