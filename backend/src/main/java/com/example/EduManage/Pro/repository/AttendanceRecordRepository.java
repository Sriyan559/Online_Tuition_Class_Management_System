package com.example.EduManage.Pro.repository;

import com.example.EduManage.Pro.model.AttendanceRecord;
import com.example.EduManage.Pro.model.AttendanceSession;
import com.example.EduManage.Pro.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface AttendanceRecordRepository extends JpaRepository<AttendanceRecord, Integer> {
    boolean existsBySessionAndStudentUser(AttendanceSession session, User studentUser);
    
    @Query("SELECT r FROM AttendanceRecord r JOIN FETCH r.studentUser u WHERE r.session.id = :sessionId")
    List<AttendanceRecord> findBySessionIdWithStudent(@Param("sessionId") Integer sessionId);
    
    long countBySessionId(Integer sessionId);
}
