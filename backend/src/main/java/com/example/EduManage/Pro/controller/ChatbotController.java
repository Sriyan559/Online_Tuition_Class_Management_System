package com.example.EduManage.Pro.controller;

import com.example.EduManage.Pro.model.User;
import com.example.EduManage.Pro.service.ChatbotService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
public class ChatbotController {

    private final ChatbotService chatbotService;

    @PostMapping
    public ResponseEntity<Map<String, Object>> chat(@RequestBody Map<String, String> payload, @AuthenticationPrincipal User user) {
        String query = payload.get("query");
        String username = payload.get("username");
        return ResponseEntity.ok(chatbotService.processIntent(query, username, user));
    }

    @GetMapping("/proactive")
    public ResponseEntity<Map<String, Object>> getProactiveAlerts(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(chatbotService.checkProactiveAlerts(user));
    }
}
