package com.hercycle.service;

import com.hercycle.dto.ActivityLogDto;
import com.hercycle.entity.User;
import com.hercycle.entity.UserActivityLog;
import com.hercycle.repository.UserActivityLogRepository;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.time.LocalDateTime;

@Service
public class ActivityLogService {

    private final UserActivityLogRepository activityLogRepository;

    public ActivityLogService(UserActivityLogRepository activityLogRepository) {
        this.activityLogRepository = activityLogRepository;
    }

    public void log(User user, String actionType, String description) {
        if (user == null) return;
        UserActivityLog entry = new UserActivityLog();
        entry.setUser(user);
        entry.setUserEmail(user.getEmail());
        entry.setActionType(actionType);
        entry.setDescription(description);
        entry.setCreatedAt(LocalDateTime.now());

        ServletRequestAttributes attrs = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
        if (attrs != null) {
            HttpServletRequest req = attrs.getRequest();
            String ip = req.getHeader("X-Forwarded-For");
            if (ip == null || ip.isBlank()) {
                ip = req.getRemoteAddr();
            }
            entry.setIpAddress(ip);
            String ua = req.getHeader("User-Agent");
            if (ua != null && ua.length() > 490) {
                ua = ua.substring(0, 490);
            }
            entry.setUserAgent(ua);
        }

        activityLogRepository.save(entry);
    }

    public Page<ActivityLogDto> getUserLogs(Long userId, Pageable pageable) {
        return activityLogRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable)
                .map(l -> new ActivityLogDto(
                        l.getId(),
                        l.getActionType(),
                        l.getDescription(),
                        l.getIpAddress(),
                        l.getCreatedAt()
                ));
    }
}
