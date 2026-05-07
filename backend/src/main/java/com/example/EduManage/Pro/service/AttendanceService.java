package com.example.EduManage.Pro.service;

import com.example.EduManage.Pro.dto.attendance.LiveAttendanceDTO;
import com.example.EduManage.Pro.dto.attendance.QRPayload;
import com.example.EduManage.Pro.dto.attendance.QRResponseDTO;
import com.example.EduManage.Pro.dto.attendance.SessionStatsDTO;
import com.example.EduManage.Pro.model.AttendanceRecord;
import com.example.EduManage.Pro.model.AttendanceSession;
import com.example.EduManage.Pro.model.Student;
import com.example.EduManage.Pro.model.TuitionClass;
import com.example.EduManage.Pro.model.User;
import com.example.EduManage.Pro.repository.AttendanceRecordRepository;
import com.example.EduManage.Pro.repository.AttendanceSessionRepository;
import com.example.EduManage.Pro.repository.EnrollmentRepository;
import com.example.EduManage.Pro.repository.StudentRepository;
import com.example.EduManage.Pro.repository.TuitionClassRepository;
import com.example.EduManage.Pro.security.AttendanceQRUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AttendanceService {

    private final AttendanceSessionRepository sessionRepo;
    private final AttendanceRecordRepository recordRepo;
    private final TuitionClassRepository classRepo;
    private final EnrollmentRepository enrollmentRepo;
    private final StudentRepository studentRepo;
    private final AttendanceQRUtils qrUtils;
    private final SimpMessagingTemplate messagingTemplate;

    @Transactional
    public QRResponseDTO startSession(Integer classId, User teacherUser) {
        TuitionClass tuitionClass = classRepo.findById(classId)
                .orElseThrow(() -> new RuntimeException("Class not found"));

        if (tuitionClass.getTeacher() != null && tuitionClass.getTeacher().getUser() != null) {
            if (!tuitionClass.getTeacher().getUser().getId().equals(teacherUser.getId())) {
                throw new RuntimeException("Not authorized for this class");
            }
        }

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime expiry = now.plusMinutes(2); // 2 minutes expiry

        AttendanceSession session = AttendanceSession.builder()
                .tuitionClass(tuitionClass)
                .createdBy(teacherUser)
                .startTime(now)
                .expiryTime(expiry)
                .status("ACTIVE")
                .secureToken(UUID.randomUUID().toString())
                .build();

        session = sessionRepo.save(session);

        long expiryTimeMillis = System.currentTimeMillis() + (2 * 60 * 1000);

        QRPayload payload = QRPayload.builder()
                .sessionId(session.getId())
                .classId(classId)
                .secureToken(session.getSecureToken())
                .expiryTime(expiryTimeMillis)
                .build();

        String qrToken = qrUtils.generateQRToken(payload);

        // Notify students
        messagingTemplate.convertAndSend("/topic/class/" + classId + "/attendance", 
                "SESSION_STARTED " + session.getId());

        return QRResponseDTO.builder()
                .sessionId(session.getId())
                .qrCodeData(qrToken)
                .expiryTimeMillis(expiryTimeMillis)
                .build();
    }

    @Transactional
    public void endSession(Integer sessionId, User teacherUser) {
        AttendanceSession session = sessionRepo.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session not found"));

        if (!session.getCreatedBy().getId().equals(teacherUser.getId())) {
            throw new RuntimeException("Not authorized");
        }

        session.setStatus("CLOSED");
        sessionRepo.save(session);

        // Notify students
        messagingTemplate.convertAndSend("/topic/class/" + session.getTuitionClass().getId() + "/attendance", 
                "SESSION_ENDED " + session.getId());
    }

    @Transactional
    public void markAttendance(String qrData, User studentUser) {
        QRPayload payload = qrUtils.validateAndExtract(qrData);

        if (payload == null) {
            throw new RuntimeException("Invalid or expired QR code.");
        }

        AttendanceSession session = sessionRepo.findByIdAndStatus(payload.getSessionId(), "ACTIVE")
                .orElseThrow(() -> new RuntimeException("Session is not active or doesn't exist."));

        if (session.getExpiryTime().isBefore(LocalDateTime.now())) {
            session.setStatus("CLOSED");
            sessionRepo.save(session);
            throw new RuntimeException("Session expired.");
        }

        if (!session.getSecureToken().equals(payload.getSecureToken())) {
            throw new RuntimeException("Invalid token.");
        }

        // Verify Student
        Student student = studentRepo.findByUserId(studentUser.getId())
                .orElseThrow(() -> new RuntimeException("Not a valid student"));

        if (!enrollmentRepo.existsByStudentIdAndTuitionClassId(student.getId(), session.getTuitionClass().getId())) {
            throw new RuntimeException("Student not enrolled in this class.");
        }

        // Check if already marked
        if (recordRepo.existsBySessionAndStudentUser(session, studentUser)) {
            throw new RuntimeException("Attendance already marked.");
        }

        // Create record
        AttendanceRecord record = AttendanceRecord.builder()
                .session(session)
                .studentUser(studentUser)
                .timestamp(LocalDateTime.now())
                .status("PRESENT")
                .build();

        recordRepo.save(record);

        // Notify Teacher Dashboard
        LiveAttendanceDTO liveDTO = LiveAttendanceDTO.builder()
                .studentId(student.getId())
                .studentName(student.getFirstName() + " " + student.getLastName())
                .timestamp(record.getTimestamp())
                .build();

        messagingTemplate.convertAndSend("/topic/session/" + session.getId() + "/stats", 
                getSessionStats(session.getId(), session.getTuitionClass().getId()));
    }

    public SessionStatsDTO getSessionStats(Integer sessionId, Integer classId) {
        long totalStudents = enrollmentRepo.countByTuitionClassId(classId);
        List<AttendanceRecord> records = recordRepo.findBySessionIdWithStudent(sessionId);
        long presentCount = records.size();
        long absentCount = totalStudents - presentCount;

        List<LiveAttendanceDTO> presentList = records.stream().map(r -> {
            // Find student mapped to user. For better performance we can use a query with JOIN.
            // Using student repository here:
            Student student = studentRepo.findByUserId(r.getStudentUser().getId()).orElse(null);
            String name = student != null ? student.getFirstName() + " " + student.getLastName() : "Unknown";
            Integer sId = student != null ? student.getId() : 0;
            return LiveAttendanceDTO.builder()
                    .studentId(sId)
                    .studentName(name)
                    .timestamp(r.getTimestamp())
                    .build();
        }).collect(Collectors.toList());

        return SessionStatsDTO.builder()
                .sessionId(sessionId)
                .totalStudents(totalStudents)
                .presentCount(presentCount)
                .absentCount(absentCount > 0 ? absentCount : 0)
                .presentStudents(presentList)
                .build();
    }
}
