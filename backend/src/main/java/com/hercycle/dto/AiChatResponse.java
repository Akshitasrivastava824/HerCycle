package com.hercycle.dto;

import java.util.List;

public record AiChatResponse(
        String reply,
        String detectedLanguage,
        String suggestedRoute,
        String suggestedActionLabel,
        String actionExecuted,
        List<String> followUpSuggestions
) {}
