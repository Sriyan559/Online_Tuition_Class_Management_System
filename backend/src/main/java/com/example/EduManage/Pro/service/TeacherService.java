package com.example.EduManage.Pro.service;

import com.example.EduManage.Pro.model.Teacher;
import com.example.EduManage.Pro.repository.TeacherRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class TeacherService {

    private final TeacherRepository teacherRepository;

    public List<Teacher> getAllTeachers() {
        return teacherRepository.findAll();
    }

    public Teacher getTeacherById(Integer id) {
        return teacherRepository.findById(id).orElseThrow(() -> new RuntimeException("Teacher not found"));
    }

    public Teacher createTeacher(Teacher teacher) {
        return teacherRepository.save(teacher);
    }

    public Teacher updateTeacher(Integer id, Teacher updatedTeacher) {
        Teacher existingTeacher = getTeacherById(id);
        existingTeacher.setFirstName(updatedTeacher.getFirstName());
        existingTeacher.setLastName(updatedTeacher.getLastName());
        existingTeacher.setPhone(updatedTeacher.getPhone());
        existingTeacher.setQualification(updatedTeacher.getQualification());
        existingTeacher.setSubjectSpecialization(updatedTeacher.getSubjectSpecialization());
        existingTeacher.setAddress(updatedTeacher.getAddress());
        existingTeacher.setExperience(updatedTeacher.getExperience());
        if (updatedTeacher.getProfileImageUrl() != null) {
            existingTeacher.setProfileImageUrl(updatedTeacher.getProfileImageUrl());
        }
        return teacherRepository.save(existingTeacher);
    }

    public Teacher uploadProfileImage(Integer id, MultipartFile file) {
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

        Teacher teacher = getTeacherById(id);
        try {
            Path uploadDir = Paths.get(System.getProperty("user.home"), "edumanage-pro", "teacher-profile-images");
            Files.createDirectories(uploadDir);
            String fileName = "teacher-" + id + "-" + UUID.randomUUID() + ext;
            Path target = uploadDir.resolve(fileName);
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
            teacher.setProfileImageUrl("/api/teachers/profile-images/" + fileName);
            return teacherRepository.save(teacher);
        } catch (IOException io) {
            throw new RuntimeException("Failed to save profile image", io);
        }
    }

    private static String extensionOf(String fileName) {
        int idx = fileName.lastIndexOf('.');
        return idx >= 0 ? fileName.substring(idx) : "";
    }
}
