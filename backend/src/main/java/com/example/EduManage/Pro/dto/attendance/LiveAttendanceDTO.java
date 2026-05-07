package com.example.EduManage.Pro.dto.attendance;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LiveAttendanceDTO {
    private Integer studentId;
    private String studentName;
    private LocalDateTime timestamp;
}
