package com.example.EduManage.Pro.controller;

import com.example.EduManage.Pro.model.Teacher;
import com.example.EduManage.Pro.service.TeacherService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Objects;

@RestController
@RequestMapping("/api/teachers")
@RequiredArgsConstructor
public class TeacherController {

    private final TeacherService teacherService;

    @GetMapping
    public ResponseEntity<List<Teacher>> getAllTeachers() {
        return ResponseEntity.ok(teacherService.getAllTeachers());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Teacher> getTeacherById(@PathVariable("id") Integer id) {
        return ResponseEntity.ok(teacherService.getTeacherById(id));
    }

    @PostMapping
    public ResponseEntity<Teacher> createTeacher(@RequestBody Teacher teacher) {
        return ResponseEntity.ok(teacherService.createTeacher(teacher));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Teacher> updateTeacher(@PathVariable("id") Integer id, @RequestBody Teacher updatedTeacher) {
        return ResponseEntity.ok(teacherService.updateTeacher(id, updatedTeacher));
    }

    @PostMapping("/{id}/profile-image")
    public ResponseEntity<Teacher> uploadProfileImage(
            @PathVariable("id") Integer id,
            @RequestParam("file") MultipartFile file
    ) {
        return ResponseEntity.ok(teacherService.uploadProfileImage(id, file));
    }

    @GetMapping("/{id}/profile-image")
    public ResponseEntity<Resource> getTeacherProfileImage(@PathVariable("id") Integer id) {
        Teacher teacher = teacherService.getTeacherById(id);
        String url = teacher.getProfileImageUrl();
        if (url == null || url.isBlank()) return ResponseEntity.notFound().build();

        int slash = url.lastIndexOf('/');
        if (slash < 0 || slash >= url.length() - 1) return ResponseEntity.notFound().build();
        String fileName = url.substring(slash + 1);

        Path file = Objects.requireNonNull(Paths.get(System.getProperty("user.home"), "edumanage-pro", "teacher-profile-images", fileName).normalize());
        Resource resource = new FileSystemResource(file);
        if (!resource.exists()) return ResponseEntity.notFound().build();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + resource.getFilename() + "\"")
                .contentType(Objects.requireNonNull(MediaType.APPLICATION_OCTET_STREAM))
                .body(resource);
    }

    @GetMapping("/profile-images/{fileName:.+}")
    public ResponseEntity<Resource> getProfileImage(@PathVariable("fileName") String fileName) {
        Path file = Objects.requireNonNull(Paths.get(System.getProperty("user.home"), "edumanage-pro", "teacher-profile-images", fileName).normalize());
        Resource resource = new FileSystemResource(file);
        if (!resource.exists()) return ResponseEntity.notFound().build();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + resource.getFilename() + "\"")
                .contentType(Objects.requireNonNull(MediaType.APPLICATION_OCTET_STREAM))
                .body(resource);
    }
}
