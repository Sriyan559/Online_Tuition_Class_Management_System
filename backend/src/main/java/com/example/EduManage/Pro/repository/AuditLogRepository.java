package com.example.EduManage.Pro.repository;

import com.example.EduManage.Pro.model.AuditLog;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Integer> {
    List<AuditLog> findByUserIdOrderByCreatedAtDesc(Integer userId, Pageable pageable);
    List<AuditLog> findAllByOrderByCreatedAtDesc(Pageable pageable);
}
