package com.example.EduManage.Pro.controller;

import com.example.EduManage.Pro.model.Announcement;
import com.example.EduManage.Pro.model.User;
import com.example.EduManage.Pro.service.AnnouncementService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/announcements")
@RequiredArgsConstructor
public class AnnouncementController {

    private final AnnouncementService announcementService;

    @GetMapping
    public ResponseEntity<List<Announcement>> getAnnouncements(@RequestParam(required = false) String role) {
        if (role != null) return ResponseEntity.ok(announcementService.getAnnouncementsForRole(role));
        return ResponseEntity.ok(announcementService.getAllAnnouncements());
    }

    @PostMapping
    public ResponseEntity<Announcement> createAnnouncement(
            @RequestBody Announcement announcement,
            @AuthenticationPrincipal org.springframework.security.core.userdetails.UserDetails principal
    ) {
        if (principal == null) return ResponseEntity.status(401).build();
        User user = null; // Would be resolved from principal in real app
        return ResponseEntity.ok(announcementService.createAnnouncement(announcement, user));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Announcement> updateAnnouncement(
            @PathVariable Integer id,
            @RequestBody Announcement announcement
    ) {
        return ResponseEntity.ok(announcementService.updateAnnouncement(id, announcement));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteAnnouncement(@PathVariable Integer id) {
        announcementService.deleteAnnouncement(id);
        return ResponseEntity.ok(Map.of("message", "Announcement deleted"));
    }
}
