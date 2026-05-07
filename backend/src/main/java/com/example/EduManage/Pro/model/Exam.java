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
public class Exam {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne
    @JoinColumn(name = "class_id")
    private TuitionClass tuitionClass;

    private String examName; // e.g. "Mid-Term", "Finals"
    private String examType; // MID_TERM, FINAL, QUIZ, ASSIGNMENT
    private LocalDate examDate;
    private Double totalMarks;
    private String paperUrl;
}
