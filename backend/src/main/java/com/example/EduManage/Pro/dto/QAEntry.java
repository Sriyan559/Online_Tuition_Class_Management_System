package com.example.EduManage.Pro.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class QAEntry {
    private Integer id;
    private String role;
    private String intent;
    private String question;
    private String answer;
    private String action;
}
