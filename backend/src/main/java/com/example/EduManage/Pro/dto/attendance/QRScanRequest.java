package com.example.EduManage.Pro.dto.attendance;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class QRScanRequest {
    private String qrData; // This will hold the JWT or JSON string generated via QR
}
