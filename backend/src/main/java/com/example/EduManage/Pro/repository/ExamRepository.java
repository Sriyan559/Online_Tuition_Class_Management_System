package com.example.EduManage.Pro.repository;

import com.example.EduManage.Pro.model.Exam;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExamRepository extends JpaRepository<Exam, Integer> {
    void deleteByTuitionClassId(Integer classId);

    List<Exam> findByTuitionClassId(Integer classId);
}
