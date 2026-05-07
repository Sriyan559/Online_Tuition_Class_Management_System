package com.example.EduManage.Pro.repository;

import com.example.EduManage.Pro.model.FeeStructure;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FeeStructureRepository extends JpaRepository<FeeStructure, Integer> {
    void deleteByTuitionClassId(Integer classId);

    List<FeeStructure> findByTuitionClassId(Integer classId);
}
