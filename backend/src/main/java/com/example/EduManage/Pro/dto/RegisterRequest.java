package com.example.EduManage.Pro.dto;

import com.example.EduManage.Pro.model.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class RegisterRequest {
    private String firstName;
    private String lastName;
    private String email;
    private String password;
    private Role role;

    // Optional: only used when registering as PARENT.
    // Current backend may ignore these fields until parent-student linking is implemented.
    private String parentStudentName;
    private Integer parentStudentId;
}
