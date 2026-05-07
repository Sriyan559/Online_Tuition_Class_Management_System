package com.example.EduManage.Pro.controller;

import com.example.EduManage.Pro.model.AuditLog;
import com.example.EduManage.Pro.service.AuditLogService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/audit-logs")
@RequiredArgsConstructor
public class AuditLogController {

    private final AuditLogService auditLogService;

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<AuditLog>> getLogsForUser(
            @PathVariable Integer userId,
            @RequestParam(defaultValue = "50") int limit
    ) {
        return ResponseEntity.ok(auditLogService.getLogsForUser(userId, limit));
    }

    @GetMapping
    public ResponseEntity<List<AuditLog>> getAllLogs(@RequestParam(defaultValue = "100") int limit) {
        return ResponseEntity.ok(auditLogService.getAllLogs(limit));
    }
}
