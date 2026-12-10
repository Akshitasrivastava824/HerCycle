package com.hercycle.controller;

import com.hercycle.dto.AiChatRequest;
import com.hercycle.dto.AiChatResponse;
import com.hercycle.security.UserPrincipal;
import com.hercycle.service.AiService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ai")
@Tag(name = "HerCycle AI Assistant", description = "Multilingual AI guidance and cycle assistant")
public class AiController {

    private final AiService aiService;

    public AiController(AiService aiService) {
        this.aiService = aiService;
    }

    @PostMapping("/chat")
    @Operation(summary = "Chat with HerCycle AI in English, Hindi, or Hinglish")
    public ResponseEntity<AiChatResponse> chat(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody AiChatRequest request) {
        return ResponseEntity.ok(aiService.chat(principal.getId(), request));
    }
}
