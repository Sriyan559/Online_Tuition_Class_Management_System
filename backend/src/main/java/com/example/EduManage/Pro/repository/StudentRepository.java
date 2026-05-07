package com.example.EduManage.Pro.repository;

import com.example.EduManage.Pro.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentRepository extends JpaRepository<Student, Integer> {
    @Query("SELECT DISTINCT s FROM Student s LEFT JOIN FETCH s.user")
    List<Student> findAllWithUser();

    Optional<Student> findByUserId(Integer userId);

    List<Student> findByParentEmail(String parentEmail);
}
