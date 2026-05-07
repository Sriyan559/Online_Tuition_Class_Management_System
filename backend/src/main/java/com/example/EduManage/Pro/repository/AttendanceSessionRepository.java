package com.example.EduManage.Pro.repository;

import com.example.EduManage.Pro.model.AttendanceSession;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AttendanceSessionRepository extends JpaRepository<AttendanceSession, Integer> {
    void deleteByTuitionClassId(Integer classId);

    Optional<AttendanceSession> findByIdAndStatus(Integer id, String status);
}
