package com.example.EduManage.Pro.repository;

import com.example.EduManage.Pro.model.Announcement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AnnouncementRepository extends JpaRepository<Announcement, Integer> {
    List<Announcement> findByRoleTargetOrderByCreatedAtDesc(String roleTarget);
    List<Announcement> findByRoleTarget(String roleTarget);
}
