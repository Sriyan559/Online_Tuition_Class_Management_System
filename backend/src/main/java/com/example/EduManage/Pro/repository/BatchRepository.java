package com.example.EduManage.Pro.repository;

import com.example.EduManage.Pro.model.Batch;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BatchRepository extends JpaRepository<Batch, Integer> {
    void deleteByTuitionClassId(Integer classId);

    List<Batch> findByTuitionClassId(Integer classId);
}
