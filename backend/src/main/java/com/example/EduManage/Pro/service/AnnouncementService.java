package com.example.EduManage.Pro.service;

import com.example.EduManage.Pro.model.Announcement;
import com.example.EduManage.Pro.model.User;
import com.example.EduManage.Pro.repository.AnnouncementRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Service
@RequiredArgsConstructor
public class AnnouncementService {

    private final AnnouncementRepository announcementRepository;

    public List<Announcement> getAnnouncementsForRole(String role) {
        List<Announcement> all = announcementRepository.findByRoleTargetOrderByCreatedAtDesc("ALL");
        List<Announcement> roleSpecific = announcementRepository.findByRoleTargetOrderByCreatedAtDesc(role);
        return Stream.concat(all.stream(), roleSpecific.stream())
                .sorted((a, b) -> (b.getCreatedAt() != null && a.getCreatedAt() != null)
                        ? b.getCreatedAt().compareTo(a.getCreatedAt()) : 0)
                .distinct()
                .limit(50)
                .collect(Collectors.toList());
    }

    public Announcement createAnnouncement(Announcement announcement, User createdBy) {
        announcement.setCreatedBy(createdBy);
        announcement.setCreatedAt(LocalDateTime.now());
        return announcementRepository.save(announcement);
    }

    public List<Announcement> getAllAnnouncements() {
        return announcementRepository.findAll();
    }

    public Announcement updateAnnouncement(Integer id, Announcement incoming) {
        Announcement existing = announcementRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Announcement not found"));

        if (incoming.getTitle() != null) existing.setTitle(incoming.getTitle());
        if (incoming.getBody() != null) existing.setBody(incoming.getBody());
        if (incoming.getRoleTarget() != null) existing.setRoleTarget(incoming.getRoleTarget());
        return announcementRepository.save(existing);
    }

    public void deleteAnnouncement(Integer id) {
        if (!announcementRepository.existsById(id)) {
            throw new NoSuchElementException("Announcement not found");
        }
        announcementRepository.deleteById(id);
    }
}
