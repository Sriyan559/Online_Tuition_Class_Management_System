package com.example.EduManage.Pro.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
public class TimetableSlot {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne
    @JoinColumn(name = "class_id")
    private TuitionClass tuitionClass;
    @ManyToOne
    @JoinColumn(name = "branch_id")
    private Branch branch;
    private Integer dayOfWeek; // 1=Monday .. 7=Sunday
    private LocalTime startTime;
    private LocalTime endTime;
    private String room;
}
