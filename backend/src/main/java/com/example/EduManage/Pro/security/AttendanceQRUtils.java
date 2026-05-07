package com.example.EduManage.Pro.security;

import com.example.EduManage.Pro.dto.attendance.QRPayload;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Component;

import java.security.Key;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

@Component
public class AttendanceQRUtils {
    // A separate secure key for QR signing
    private static final String QR_SECRET = "9E234ADF8259A2B47D6846B92C7F1AE350C6D3B18F84729124DECA98451F6E20";

    private Key getSignInKey() {
        byte[] keyBytes = Decoders.BASE64.decode(QR_SECRET);
        return Keys.hmacShaKeyFor(keyBytes);
    }

    public String generateQRToken(QRPayload payload) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("sessionId", payload.getSessionId());
        claims.put("classId", payload.getClassId());
        claims.put("secureToken", payload.getSecureToken());

        return Jwts.builder()
                .setClaims(claims)
                .setIssuedAt(new Date(System.currentTimeMillis()))
                .setExpiration(new Date(payload.getExpiryTime()))
                .signWith(getSignInKey(), SignatureAlgorithm.HS256)
                .compact();
    }

    public QRPayload validateAndExtract(String token) {
        try {
            Claims claims = Jwts.parserBuilder()
                    .setSigningKey(getSignInKey())
                    .build()
                    .parseClaimsJws(token)
                    .getBody();

            return QRPayload.builder()
                    .sessionId(claims.get("sessionId", Integer.class))
                    .classId(claims.get("classId", Integer.class))
                    .secureToken(claims.get("secureToken", String.class))
                    .expiryTime(claims.getExpiration().getTime())
                    .build();
        } catch (Exception e) {
            return null; // Invalid or expired token
        }
    }
}
