package com.hercycle.dto;

import jakarta.validation.constraints.NotBlank;
import java.util.List;

public record AiChatRequest(
        @NotBlank(message = "Message is required")
        String message,
        String language,
        String currentRoute,
        Boolean fullControlEnabled,
        List<ChatTurn> history
) {
    public record ChatTurn(String role, String text) {}
}
