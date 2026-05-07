package com.example.EduManage.Pro.repository;

import com.example.EduManage.Pro.model.Enrollment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EnrollmentRepository extends JpaRepository<Enrollment, Integer> {
    void deleteByTuitionClassId(Integer classId);

    List<Enrollment> findByStudentId(Integer studentId);
    List<Enrollment> findByTuitionClassId(Integer classId);
    long countByTuitionClassId(Integer classId);
    boolean existsByStudentIdAndTuitionClassId(Integer studentId, Integer classId);
}
