package com.example.EduManage.Pro.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
public class Attendance {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne
    @JoinColumn(name = "enrollment_id")
    private Enrollment enrollment;

    private LocalDate date;
    // PRESENT, ABSENT, LATE, EXCUSED
    private String status;
    private String remarks;

    // QR / secure session-based attendance
    private String sessionToken;
    private LocalDateTime checkInTime;
    private String attendanceType; // QR, SESSION, MANUAL
}
