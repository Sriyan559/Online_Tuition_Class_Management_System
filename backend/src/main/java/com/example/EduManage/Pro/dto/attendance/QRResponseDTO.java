package com.example.EduManage.Pro.dto.attendance;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QRResponseDTO {
    private Integer sessionId;
    private String qrCodeData; // The JWT string
    private long expiryTimeMillis;
}
