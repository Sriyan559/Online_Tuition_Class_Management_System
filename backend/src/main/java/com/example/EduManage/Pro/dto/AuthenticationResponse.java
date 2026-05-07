package com.example.EduManage.Pro.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class AuthenticationResponse {
    private String token;
    private String role;
    private Integer userId;
    private Integer entityId; // studentId or teacherId depending on role
    private String email;
    private String username;
}
