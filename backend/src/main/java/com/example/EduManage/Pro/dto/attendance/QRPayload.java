package com.example.EduManage.Pro.dto.attendance;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QRPayload {
    private Integer sessionId;
    private Integer classId;
    private String secureToken;
    private long expiryTime; 
}
