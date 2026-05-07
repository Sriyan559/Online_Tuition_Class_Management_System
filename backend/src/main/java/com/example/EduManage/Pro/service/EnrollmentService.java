package com.example.EduManage.Pro.service;

import com.example.EduManage.Pro.model.Enrollment;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class EnrollmentService {

    private final com.example.EduManage.Pro.repository.EnrollmentRepository enrollmentRepository;
    private final com.example.EduManage.Pro.repository.StudentRepository studentRepository;
    private final com.example.EduManage.Pro.repository.TuitionClassRepository tuitionClassRepository;

    public List<Enrollment> getStudentEnrollments(Integer studentId) {
        return enrollmentRepository.findByStudentId(studentId);
    }

    public Enrollment enrollStudent(com.example.EduManage.Pro.dto.EnrollmentRequest request) {
        var student = studentRepository.findById(request.getStudentId()).orElseThrow();
        var tuitionClass = tuitionClassRepository.findById(request.getClassId()).orElseThrow();

        var enrollment = Enrollment.builder()
                .student(student)
                .tuitionClass(tuitionClass)
                .enrollmentDate(LocalDate.now())
                .status("ACTIVE")
                .build();

        return enrollmentRepository.save(enrollment);
    }
}
