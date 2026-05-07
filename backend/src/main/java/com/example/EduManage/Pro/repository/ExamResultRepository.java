package com.example.EduManage.Pro.repository;

import com.example.EduManage.Pro.model.ExamResult;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ExamResultRepository extends JpaRepository<ExamResult, Integer> {

    void deleteByExam_Id(Integer examId);

    void deleteByExam_TuitionClass_Id(Integer classId);

    List<ExamResult> findByStudentId(Integer studentId);
    List<ExamResult> findByExamId(Integer examId);

    @Query("SELECT er FROM ExamResult er JOIN FETCH er.student s LEFT JOIN FETCH s.user WHERE er.exam.id = :examId")
    List<ExamResult> findByExamIdWithStudent(@Param("examId") Integer examId);

    @Query("SELECT er FROM ExamResult er JOIN FETCH er.exam e JOIN FETCH e.tuitionClass tc LEFT JOIN FETCH tc.teacher WHERE er.id = :id")
    Optional<ExamResult> fetchByIdWithExamAndClass(@Param("id") Integer id);
}
