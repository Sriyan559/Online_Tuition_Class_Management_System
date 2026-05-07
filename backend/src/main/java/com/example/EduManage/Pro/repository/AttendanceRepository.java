package com.example.EduManage.Pro.repository;

import com.example.EduManage.Pro.model.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Integer> {
    void deleteByEnrollment_TuitionClass_Id(Integer classId);

    List<Attendance> findByEnrollmentId(Integer enrollmentId);
    List<Attendance> findByEnrollment_TuitionClass_IdAndDate(Integer classId, LocalDate date);
    List<Attendance> findByEnrollment_TuitionClass_IdAndDateBetween(Integer classId, LocalDate start, LocalDate end);
    List<Attendance> findByEnrollment_Student_IdAndDateBetween(Integer studentId, LocalDate start, LocalDate end);
}
