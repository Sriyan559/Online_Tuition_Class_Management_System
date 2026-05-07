package com.example.EduManage.Pro.controller;

import com.example.EduManage.Pro.model.FeeStructure;
import com.example.EduManage.Pro.model.Payment;
import com.example.EduManage.Pro.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @GetMapping("/student/{studentId}")
    public ResponseEntity<List<Payment>> getStudentPayments(@PathVariable Integer studentId) {
        return ResponseEntity.ok(paymentService.getStudentPayments(studentId));
    }

    @PostMapping
    public ResponseEntity<Payment> processPayment(@RequestBody Payment payment) {
        return ResponseEntity.ok(paymentService.processPayment(payment));
    }

    @PostMapping("/online")
    public ResponseEntity<Payment> processOnlinePayment(@RequestBody Payment payment) {
        return ResponseEntity.ok(paymentService.processOnlinePayment(payment));
    }

    @PostMapping("/offline")
    public ResponseEntity<Payment> processOfflinePayment(@RequestBody Payment payment) {
        return ResponseEntity.ok(paymentService.processOfflinePayment(payment));
    }

    @GetMapping("/pending")
    public ResponseEntity<List<Payment>> getPendingPayments() {
        return ResponseEntity.ok(paymentService.getPendingPayments());
    }

    @PutMapping("/approve/{id}")
    public ResponseEntity<Payment> approvePayment(@PathVariable Integer id) {
        return ResponseEntity.ok(paymentService.approvePayment(id));
    }

    @PutMapping("/reject/{id}")
    public ResponseEntity<Payment> rejectPayment(@PathVariable Integer id, @RequestBody Map<String, String> payload) {
        return ResponseEntity.ok(paymentService.rejectPayment(id, payload.get("reason")));
    }

    @PostMapping("/upload-slip")
    public ResponseEntity<Map<String, String>> uploadSlip(@RequestParam("file") org.springframework.web.multipart.MultipartFile file) {
        try {
            String dir = "uploads/slips/";
            java.io.File directory = new java.io.File(dir);
            if (!directory.exists()) directory.mkdirs();
            String originalFilename = file.getOriginalFilename();
            if (originalFilename == null) originalFilename = "slip";
            String filename = System.currentTimeMillis() + "_" + originalFilename.replaceAll("[^a-zA-Z0-9.\\-]", "_");
            java.nio.file.Path path = java.nio.file.Paths.get(dir + filename);
            java.nio.file.Files.copy(file.getInputStream(), path);
            return ResponseEntity.ok(Map.of("url", "/api/payments/slips/" + filename));
        } catch (Exception e) {
            throw new RuntimeException("Could not store the file. Error: " + e.getMessage());
        }
    }

    @GetMapping("/slips/{filename:.+}")
    public ResponseEntity<org.springframework.core.io.Resource> getSlip(@PathVariable String filename) {
        try {
            java.nio.file.Path file = java.nio.file.Paths.get("uploads/slips/" + filename);
            org.springframework.core.io.Resource resource = new org.springframework.core.io.UrlResource(file.toUri());
            if (resource.exists() || resource.isReadable()) {
                return ResponseEntity.ok().header(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\"" + resource.getFilename() + "\"").body(resource);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (java.net.MalformedURLException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/fee-structures")
    public ResponseEntity<List<FeeStructure>> getFeeStructures(@RequestParam(required = false) Integer classId) {
        return ResponseEntity.ok(paymentService.getFeeStructures(classId));
    }

    @PostMapping("/fee-structures")
    public ResponseEntity<FeeStructure> createFeeStructure(@RequestBody FeeStructure feeStructure) {
        return ResponseEntity.ok(paymentService.createFeeStructure(feeStructure));
    }

    @GetMapping("/outstanding/student/{studentId}")
    public ResponseEntity<Map<String, Object>> getOutstanding(@PathVariable Integer studentId) {
        return ResponseEntity.ok(paymentService.getOutstandingBalance(studentId));
    }

    @GetMapping("/financial-summary")
    public ResponseEntity<Map<String, Object>> getFinancialSummary(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end
    ) {
        if (start == null) start = LocalDate.now().minusMonths(12);
        if (end == null) end = LocalDate.now();
        return ResponseEntity.ok(paymentService.getFinancialSummary(start, end));
    }
}
