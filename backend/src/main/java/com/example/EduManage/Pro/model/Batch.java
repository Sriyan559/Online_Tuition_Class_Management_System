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
public class Batch {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private String name; // e.g. "Batch A 2026"
    @ManyToOne
    @JoinColumn(name = "class_id")
    private TuitionClass tuitionClass;
    private LocalDate startDate;
    private LocalDate endDate;
}
