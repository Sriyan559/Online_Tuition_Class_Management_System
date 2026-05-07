package com.example.EduManage.Pro.service;

import com.example.EduManage.Pro.dto.EnrollmentRequest;
import com.example.EduManage.Pro.model.FeeStructure;
import com.example.EduManage.Pro.model.Payment;
import com.example.EduManage.Pro.repository.FeeStructureRepository;
import com.example.EduManage.Pro.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final FeeStructureRepository feeStructureRepository;
    private final EnrollmentService enrollmentService;

    public List<Payment> getStudentPayments(Integer studentId) {
        return paymentRepository.findByStudentId(studentId);
    }

    public Payment processPayment(Payment payment) {
        payment.setStatus("PAID");
        payment.setReceiptNumber("RCP-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        return paymentRepository.save(payment);
    }

    public Payment processOnlinePayment(Payment payment) {
        payment.setStatus("PAID");
        payment.setPaymentMethod("ONLINE");
        payment.setPaymentDate(LocalDate.now());
        payment.setReceiptNumber("ONL-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        Payment saved = paymentRepository.save(payment);
        autoEnroll(saved);
        return saved;
    }

    public Payment processOfflinePayment(Payment payment) {
        payment.setStatus("PENDING");
        payment.setPaymentMethod("OFFLINE");
        payment.setPaymentDate(LocalDate.now());
        return paymentRepository.save(payment);
    }

    public List<Payment> getPendingPayments() {
        return paymentRepository.findByStatus("PENDING");
    }

    public Payment approvePayment(Integer id) {
        Payment payment = paymentRepository.findById(id).orElseThrow();
        payment.setStatus("PAID");
        payment.setReceiptNumber("OFF-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        Payment saved = paymentRepository.save(payment);
        autoEnroll(saved);
        return saved;
    }

    public Payment rejectPayment(Integer id, String reason) {
        Payment payment = paymentRepository.findById(id).orElseThrow();
        payment.setStatus("REJECTED");
        payment.setAdminNotes(reason);
        return paymentRepository.save(payment);
    }

    private void autoEnroll(Payment payment) {
        if (payment.getStudent() != null && payment.getTuitionClass() != null) {
            EnrollmentRequest req = new EnrollmentRequest();
            req.setStudentId(payment.getStudent().getId());
            req.setClassId(payment.getTuitionClass().getId());
            try {
                enrollmentService.enrollStudent(req);
            } catch (Exception e) {
                // Ignore if already enrolled or error occurs
            }
        }
    }

    public List<FeeStructure> getFeeStructures(Integer classId) {
        if (classId != null) return feeStructureRepository.findByTuitionClassId(classId);
        return feeStructureRepository.findAll();
    }

    public FeeStructure createFeeStructure(FeeStructure feeStructure) {
        return feeStructureRepository.save(feeStructure);
    }

    public Map<String, Object> getOutstandingBalance(Integer studentId) {
        List<Payment> pending = paymentRepository.findByStudentId(studentId).stream()
                .filter(p -> "PENDING".equals(p.getStatus()) || "OVERDUE".equals(p.getStatus()))
                .collect(Collectors.toList());
        double total = pending.stream().mapToDouble(p -> p.getAmount() != null ? p.getAmount() : 0).sum();
        Map<String, Object> result = new HashMap<>();
        result.put("outstandingAmount", total);
        result.put("pendingPayments", pending);
        return result;
    }

    public Map<String, Object> getFinancialSummary(LocalDate start, LocalDate end) {
        List<Payment> all = paymentRepository.findAll();
        List<Payment> paid = all.stream().filter(p -> "PAID".equals(p.getStatus())).collect(Collectors.toList());
        double totalIncome = paid.stream().mapToDouble(p -> p.getAmount() != null ? p.getAmount() : 0).sum();
        long pendingCount = all.stream().filter(p -> "PENDING".equals(p.getStatus())).count();
        Map<String, Object> summary = new HashMap<>();
        summary.put("totalIncome", totalIncome);
        summary.put("paidCount", paid.size());
        summary.put("pendingCount", pendingCount);
        return summary;
    }
}
