package com.example.EduManage.Pro.controller;

import com.example.EduManage.Pro.dto.attendance.QRResponseDTO;
import com.example.EduManage.Pro.dto.attendance.QRScanRequest;
import com.example.EduManage.Pro.dto.attendance.SessionStatsDTO;
import com.example.EduManage.Pro.model.User;
import com.example.EduManage.Pro.repository.UserRepository;
import com.example.EduManage.Pro.service.AttendanceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/attendance")
@RequiredArgsConstructor
public class AttendanceController {

    private final AttendanceService attendanceService;
    private final UserRepository userRepository;

    private User getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @PostMapping("/session/start/{classId}")
    public ResponseEntity<QRResponseDTO> startSession(@PathVariable Integer classId) {
        User teacherUser = getCurrentUser();
        return ResponseEntity.ok(attendanceService.startSession(classId, teacherUser));
    }

    @PostMapping("/session/end/{sessionId}")
    public ResponseEntity<String> endSession(@PathVariable Integer sessionId) {
        User teacherUser = getCurrentUser();
        attendanceService.endSession(sessionId, teacherUser);
        return ResponseEntity.ok("Session ended successfully");
    }

    @PostMapping("/scan")
    public ResponseEntity<String> markAttendance(@RequestBody QRScanRequest request) {
        User studentUser = getCurrentUser();
        attendanceService.markAttendance(request.getQrData(), studentUser);
        return ResponseEntity.ok("Attendance marked successfully");
    }

    @GetMapping("/session/stats/{sessionId}/{classId}")
    public ResponseEntity<SessionStatsDTO> getSessionStats(@PathVariable Integer sessionId,
                                                           @PathVariable Integer classId) {
        // Validation could be added
        return ResponseEntity.ok(attendanceService.getSessionStats(sessionId, classId));
    }
}
