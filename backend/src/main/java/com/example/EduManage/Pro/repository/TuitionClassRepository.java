package com.example.EduManage.Pro.repository;

import com.example.EduManage.Pro.model.TuitionClass;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TuitionClassRepository extends JpaRepository<TuitionClass, Integer> {
    List<TuitionClass> findByTeacher_Id(Integer teacherId);
}
