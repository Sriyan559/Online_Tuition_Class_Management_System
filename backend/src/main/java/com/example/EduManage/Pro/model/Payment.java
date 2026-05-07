package com.example.EduManage.Pro.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne
    @JoinColumn(name = "student_id")
    private Student student;

    @ManyToOne
    @JoinColumn(name = "class_id")
    private TuitionClass tuitionClass;

    private Double amount;
    private LocalDate paymentDate;
    private String billingMonth; // e.g. "January 2026"
    
    // CASH, CARD, ONLINE, OFFLINE
    private String paymentMethod;
    // PAID, PENDING, OVERDUE, REJECTED
    private String status;
    private String receiptNumber; // Auto-generated for audit
    
    private String slipUrl;
    private String adminNotes;
}
