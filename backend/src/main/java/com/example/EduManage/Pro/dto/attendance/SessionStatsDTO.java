package com.example.EduManage.Pro.dto.attendance;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SessionStatsDTO {
    private Integer sessionId;
    private long totalStudents;
    private long presentCount;
    private long absentCount;
    private List<LiveAttendanceDTO> presentStudents;
}
