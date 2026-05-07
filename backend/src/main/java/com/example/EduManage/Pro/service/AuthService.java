package com.example.EduManage.Pro.service;

import com.example.EduManage.Pro.dto.AuthenticationRequest;
import com.example.EduManage.Pro.dto.AuthenticationResponse;
import com.example.EduManage.Pro.dto.RegisterRequest;
import com.example.EduManage.Pro.model.Role;
import com.example.EduManage.Pro.model.Student;
import com.example.EduManage.Pro.model.Teacher;
import com.example.EduManage.Pro.model.User;
import com.example.EduManage.Pro.repository.StudentRepository;
import com.example.EduManage.Pro.repository.TeacherRepository;
import com.example.EduManage.Pro.repository.UserRepository;
import com.example.EduManage.Pro.security.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

@Service
@RequiredArgsConstructor
public class AuthService {

        private final UserRepository userRepository;
        private final StudentRepository studentRepository;
        private final TeacherRepository teacherRepository;
        private final PasswordEncoder passwordEncoder;
        private final JwtUtils jwtUtils;
        private final AuthenticationManager authenticationManager;

        public AuthenticationResponse register(RegisterRequest request) {
                var user = User.builder()
                                .email(request.getEmail())
                                .password(passwordEncoder.encode(request.getPassword()))
                                .role(request.getRole() != null ? request.getRole() : Role.STUDENT)
                                .build();

                var savedUser = userRepository.save(user);

                Integer entityId = null;

                if (savedUser.getRole() == Role.STUDENT) {
                        var student = Student.builder()
                                        .user(savedUser)
                                        .firstName(request.getFirstName())
                                        .lastName(request.getLastName())
                                        .status("ACTIVE")
                                        .enrollmentDate(LocalDate.now())
                                        .verified(false)
                                        .build();
                        var savedStudent = studentRepository.save(student);
                        entityId = savedStudent.getId();
                } else if (savedUser.getRole() == Role.TEACHER) {
                        var teacher = Teacher.builder()
                                        .user(savedUser)
                                        .firstName(request.getFirstName())
                                        .lastName(request.getLastName())
                                        .build();
                        var savedTeacher = teacherRepository.save(teacher);
                        entityId = savedTeacher.getId();
                } else if (savedUser.getRole() == Role.PARENT) {
                        // Link an existing student to this parent via student's parentEmail.
                        if (request.getParentStudentId() != null) {
                                var studentOpt = studentRepository.findById(request.getParentStudentId());
                                var student = studentOpt.orElseThrow();
                                student.setParentEmail(savedUser.getEmail());
                                studentRepository.save(student);
                        }
                }

                var jwtToken = jwtUtils.generateToken(savedUser);
                return AuthenticationResponse.builder()
                                .token(jwtToken)
                                .role(savedUser.getRole().name())
                                .userId(savedUser.getId())
                                .entityId(entityId)
                                .email(savedUser.getEmail())
                                .username(request.getFirstName() + " " + request.getLastName())
                                .build();
        }

        public AuthenticationResponse authenticate(AuthenticationRequest request) {
                authenticationManager.authenticate(
                                new UsernamePasswordAuthenticationToken(
                                                request.getEmail(),
                                                request.getPassword()));
                var user = userRepository.findByEmail(request.getEmail())
                                .orElseThrow();

                Integer entityId = null;
                String username = "User";
                if (user.getRole() == Role.STUDENT) {
                        Student student = studentRepository.findByUserId(user.getId()).orElse(null);
                        if (student != null) {
                                entityId = student.getId();
                                username = student.getFirstName() + " " + student.getLastName();
                        }
                } else if (user.getRole() == Role.TEACHER) {
                        Teacher teacher = teacherRepository.findByUserId(user.getId()).orElse(null);
                        if (teacher != null) {
                                entityId = teacher.getId();
                                username = teacher.getFirstName() + " " + teacher.getLastName();
                        }
                } else {
                        // For PARENT/Admin we don't have first/last name stored on the user entity,
                        // so fall back to a role-based label.
                        username = (user.getRole() == Role.PARENT) ? "Parent User" : "Admin User";
                }

                var jwtToken = jwtUtils.generateToken(user);
                return AuthenticationResponse.builder()
                                .token(jwtToken)
                                .role(user.getRole().name())
                                .userId(user.getId())
                                .entityId(entityId)
                                .email(user.getEmail())
                                .username(username)
                                .build();
        }
}
