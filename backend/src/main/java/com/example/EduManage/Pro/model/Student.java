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
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @OneToOne
    @JoinColumn(name = "user_id", referencedColumnName = "id")
    private User user;

    private String firstName;
    private String lastName;
    private String phone;
    private String address;
    private String profileImageUrl;
    private LocalDate dob;
    
    // Additional fields for lifecycle management
    private LocalDate enrollmentDate;
    private String status; // ACTIVE, SUSPENDED, COMPLETED, INACTIVE
    private Boolean verified; // Online registration verification
    private String parentEmail; // For attendance/fee alerts
}
