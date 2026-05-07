package com.example.EduManage.Pro.controller;

import com.example.EduManage.Pro.model.Student;
import com.example.EduManage.Pro.service.StudentService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Objects;

@RestController
@RequestMapping("/api/students")
@RequiredArgsConstructor
public class StudentController {

    private final StudentService studentService;

    @GetMapping
    public ResponseEntity<List<Student>> getAllStudents() {
        return ResponseEntity.ok(studentService.getAllStudents());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Student> getStudentById(@PathVariable("id") Integer id) {
        return ResponseEntity.ok(studentService.getStudentById(id));
    }

    @PostMapping
    public ResponseEntity<Student> createStudent(@RequestBody Student student) {
        return ResponseEntity.ok(studentService.createStudent(student));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Student> updateStudent(@PathVariable("id") Integer id, @RequestBody Student student) {
        return ResponseEntity.ok(studentService.updateStudent(id, student));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteStudent(@PathVariable("id") Integer id) {
        studentService.deleteStudent(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/verify")
    public ResponseEntity<Student> verifyStudent(@PathVariable("id") Integer id) {
        return ResponseEntity.ok(studentService.verifyStudent(id));
    }

    @PostMapping("/{id}/profile-image")
    public ResponseEntity<Student> uploadProfileImage(
            @PathVariable("id") Integer id,
            @RequestParam("file") MultipartFile file
    ) {
        return ResponseEntity.ok(studentService.uploadProfileImage(id, file));
    }

    @GetMapping("/{id}/profile-image")
    public ResponseEntity<Resource> getStudentProfileImage(@PathVariable("id") Integer id) {
        Student student = studentService.getStudentById(id);
        String url = student.getProfileImageUrl();
        if (url == null || url.isBlank()) return ResponseEntity.notFound().build();

        int slash = url.lastIndexOf('/');
        if (slash < 0 || slash >= url.length() - 1) return ResponseEntity.notFound().build();
        String fileName = url.substring(slash + 1);

        Path file = Objects.requireNonNull(Paths.get(System.getProperty("user.home"), "edumanage-pro", "student-profile-images", fileName).normalize());
        Resource resource = new FileSystemResource(file);
        if (!resource.exists()) return ResponseEntity.notFound().build();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + resource.getFilename() + "\"")
                .contentType(Objects.requireNonNull(MediaType.APPLICATION_OCTET_STREAM))
                .body(resource);
    }

    @GetMapping("/profile-images/{fileName:.+}")
    public ResponseEntity<Resource> getProfileImage(@PathVariable("fileName") String fileName) {
        Path file = Objects.requireNonNull(Paths.get(System.getProperty("user.home"), "edumanage-pro", "student-profile-images", fileName).normalize());
        Resource resource = new FileSystemResource(file);
        if (!resource.exists()) return ResponseEntity.notFound().build();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + resource.getFilename() + "\"")
                .contentType(Objects.requireNonNull(MediaType.APPLICATION_OCTET_STREAM))
                .body(resource);
    }

    @GetMapping("/dashboard/{studentId}")
    public ResponseEntity<java.util.Map<String, Object>> getStudentDashboard(@PathVariable("studentId") Integer studentId) {
        return ResponseEntity.ok(studentService.getStudentDashboard(studentId));
    }

    @GetMapping("/{id}/academic-history")
    public ResponseEntity<java.util.List<com.example.EduManage.Pro.model.Enrollment>> getAcademicHistory(@PathVariable("id") Integer id) {
        return ResponseEntity.ok(studentService.getAcademicHistory(id));
    }

    @GetMapping("/parent-dashboard")
    public ResponseEntity<java.util.Map<String, Object>> getParentDashboard() {
        return ResponseEntity.ok(studentService.getParentDashboard());
    }
}
