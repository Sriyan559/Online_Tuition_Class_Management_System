package com.example.EduManage.Pro.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
public class TuitionClass {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private String className; // e.g., "Grade 10 Mathematics"
    private String subject;
    private String grade;
    
    @ManyToOne
    @JoinColumn(name = "teacher_id")
    private Teacher teacher;

    private String schedule; // e.g., "Monday 10:00 AM"
    private Double monthlyFee;
}
