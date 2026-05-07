package com.example.EduManage.Pro.service;

import com.example.EduManage.Pro.model.Enrollment;
import com.example.EduManage.Pro.model.ExamResult;
import com.example.EduManage.Pro.model.Student;
import com.example.EduManage.Pro.model.User;
import com.example.EduManage.Pro.model.Role;
import com.example.EduManage.Pro.repository.StudentRepository;
import com.example.EduManage.Pro.repository.EnrollmentRepository;
import com.example.EduManage.Pro.repository.ExamResultRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StudentService {

    private final StudentRepository studentRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final ExamResultRepository examResultRepository;

    @Transactional(readOnly = true)
    public List<Student> getAllStudents() {
        return studentRepository.findAllWithUser();
    }

    public Student getStudentById(Integer id) {
        return studentRepository.findById(id).orElseThrow();
    }

    public Student createStudent(Student student) {
        return studentRepository.save(student);
    }

    public Student updateStudent(Integer id, Student studentDetails) {
        Student student = getStudentById(id);
        student.setFirstName(studentDetails.getFirstName());
        student.setLastName(studentDetails.getLastName());
        student.setAddress(studentDetails.getAddress());
        student.setPhone(studentDetails.getPhone());
        if (studentDetails.getProfileImageUrl() != null) student.setProfileImageUrl(studentDetails.getProfileImageUrl());
        if (studentDetails.getStatus() != null) student.setStatus(studentDetails.getStatus());
        if (studentDetails.getParentEmail() != null) student.setParentEmail(studentDetails.getParentEmail());
        return studentRepository.save(student);
    }

    public Student uploadProfileImage(Integer id, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Please select an image file");
        }
        if (file.getSize() > 5L * 1024L * 1024L) {
            throw new IllegalArgumentException("Image is too large. Max size is 5 MB");
        }

        String originalName = Optional.ofNullable(file.getOriginalFilename()).orElse("profile");
        String ext = extensionOf(originalName).toLowerCase();
        if (!List.of(".jpg", ".jpeg", ".png", ".webp").contains(ext)) {
            throw new IllegalArgumentException("Only JPG, PNG, and WEBP images are allowed");
        }

        Student student = getStudentById(id);
        try {
            Path uploadDir = Paths.get(System.getProperty("user.home"), "edumanage-pro", "student-profile-images");
            Files.createDirectories(uploadDir);
            String fileName = "student-" + id + "-" + UUID.randomUUID() + ext;
            Path target = uploadDir.resolve(fileName);
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
            student.setProfileImageUrl("/api/students/profile-images/" + fileName);
            return studentRepository.save(student);
        } catch (IOException io) {
            throw new RuntimeException("Failed to save profile image", io);
        }
    }

    private static String extensionOf(String fileName) {
        int idx = fileName.lastIndexOf('.');
        return idx >= 0 ? fileName.substring(idx) : "";
    }

    public void deleteStudent(Integer id) {
        studentRepository.deleteById(id);
    }

    public Student verifyStudent(Integer id) {
        Student student = getStudentById(id);
        student.setVerified(true);
        return studentRepository.save(student);
    }

    public Map<String, Object> getStudentDashboard(Integer studentId) {
        Student student = getStudentById(studentId);
        List<Enrollment> enrollments = enrollmentRepository.findByStudentId(studentId);
        List<ExamResult> results = examResultRepository.findByStudentId(studentId);
        Map<String, Object> dashboard = new HashMap<>();
        dashboard.put("student", student);
        dashboard.put("enrollments", enrollments);
        dashboard.put("examResults", results);
        dashboard.put("activeEnrollments", enrollments.stream().filter(e -> "ACTIVE".equals(e.getStatus())).collect(Collectors.toList()));
        return dashboard;
    }

    public List<Enrollment> getAcademicHistory(Integer studentId) {
        return enrollmentRepository.findByStudentId(studentId);
    }

    public Map<String, Object> getParentDashboard() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof User)) {
            throw new ResponseStatusException(org.springframework.http.HttpStatus.UNAUTHORIZED, "Not authenticated");
        }
        User actor = (User) auth.getPrincipal();
        if (actor.getRole() != Role.PARENT) {
            throw new ResponseStatusException(org.springframework.http.HttpStatus.FORBIDDEN, "Not allowed");
        }

        List<Student> linked = studentRepository.findByParentEmail(actor.getEmail());
        if (linked == null || linked.isEmpty()) {
            throw new ResponseStatusException(
                    org.springframework.http.HttpStatus.NOT_FOUND,
                    "No student linked to this parent. Looked up parentEmail=" + actor.getEmail()
            );
        }

        Student primary = linked.get(0);
        Map<String, Object> dashboard = getStudentDashboard(primary.getId());
        dashboard.put("linkedStudents", linked);
        return dashboard;
    }
}
