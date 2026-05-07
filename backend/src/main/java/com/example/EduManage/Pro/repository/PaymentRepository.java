package com.example.EduManage.Pro.repository;

import com.example.EduManage.Pro.model.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Integer> {
    void deleteByTuitionClassId(Integer classId);

    List<Payment> findByStudentId(Integer studentId);
    List<Payment> findByTuitionClassId(Integer classId);
    List<Payment> findByStatus(String status);
}
