package com.example.EduManage.Pro.service;

import com.example.EduManage.Pro.model.Enrollment;
import com.example.EduManage.Pro.model.Exam;
import com.example.EduManage.Pro.model.ExamResult;
import com.example.EduManage.Pro.model.Role;
import com.example.EduManage.Pro.model.Student;
import com.example.EduManage.Pro.model.Teacher;
import com.example.EduManage.Pro.model.TuitionClass;
import com.example.EduManage.Pro.model.User;
import com.example.EduManage.Pro.repository.EnrollmentRepository;
import com.example.EduManage.Pro.repository.ExamRepository;
import com.example.EduManage.Pro.repository.ExamResultRepository;
import com.example.EduManage.Pro.repository.StudentRepository;
import com.example.EduManage.Pro.repository.TeacherRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.time.LocalDate;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ExamService {

    private final ExamRepository examRepository;
    private final ExamResultRepository examResultRepository;
    private final StudentRepository studentRepository;
    private final TeacherRepository teacherRepository;
    private final EnrollmentRepository enrollmentRepository;
    private static final long MAX_PAPER_SIZE_BYTES = 15L * 1024L * 1024L;
    private static final Set<String> ALLOWED_PAPER_EXTENSIONS = Set.of(".pdf", ".doc", ".docx");

    public Exam createExam(Exam exam) {
        return examRepository.save(exam);
    }

    @Transactional
    public Exam uploadExamPaper(Integer examId, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Please select a file");
        }
        if (file.getSize() > MAX_PAPER_SIZE_BYTES) {
            throw new IllegalArgumentException("File is too large. Max size is 15 MB");
        }
        String originalName = Optional.ofNullable(file.getOriginalFilename()).orElse("paper");
        String safeName = Paths.get(originalName).getFileName().toString();
        String ext = extensionOf(safeName).toLowerCase();
        if (!ALLOWED_PAPER_EXTENSIONS.contains(ext)) {
            throw new IllegalArgumentException("Only PDF, DOC, and DOCX files are allowed");
        }

        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new IllegalArgumentException("Exam not found"));
        try {
            Path uploadDir = Paths.get(System.getProperty("user.home"), "edumanage-pro", "exam-papers");
            Files.createDirectories(uploadDir);
            String fileName = "exam-" + examId + "-" + UUID.randomUUID() + ext;
            Path target = uploadDir.resolve(fileName);
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
            exam.setPaperUrl("/api/exams/paper-files/" + fileName);
            return examRepository.save(exam);
        } catch (IOException io) {
            throw new RuntimeException("Failed to save exam paper", io);
        }
    }

    @Transactional
    public Map<String, String> submitStudentAnswer(Integer examId, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Please select a file");
        }
        if (file.getSize() > MAX_PAPER_SIZE_BYTES) {
            throw new IllegalArgumentException("File is too large. Max size is 15 MB");
        }

        String originalName = Optional.ofNullable(file.getOriginalFilename()).orElse("answer");
        String safeName = Paths.get(originalName).getFileName().toString();
        String ext = extensionOf(safeName).toLowerCase();
        if (!ALLOWED_PAPER_EXTENSIONS.contains(ext)) {
            throw new IllegalArgumentException("Only PDF, DOC, and DOCX files are allowed");
        }

        User actor = currentUserOrThrow();
        if (actor.getRole() != Role.STUDENT) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only students can submit answers");
        }

        Student me = studentRepository.findByUserId(actor.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Student profile not linked"));

        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new IllegalArgumentException("Exam not found"));
        if (exam.getTuitionClass() == null || exam.getTuitionClass().getId() == null) {
            throw new IllegalArgumentException("Invalid exam class");
        }

        boolean enrolled = enrollmentRepository.findByStudentId(me.getId()).stream()
                .anyMatch(en -> en.getTuitionClass() != null
                        && Objects.equals(en.getTuitionClass().getId(), exam.getTuitionClass().getId())
                        && (en.getStatus() == null || "ACTIVE".equalsIgnoreCase(en.getStatus().trim())));
        if (!enrolled) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You are not enrolled in this class");
        }

        try {
            Path uploadDir = Paths.get(System.getProperty("user.home"), "edumanage-pro", "exam-submissions");
            Files.createDirectories(uploadDir);
            String fileName = "answer-exam-" + examId + "-student-" + me.getId() + "-" + UUID.randomUUID() + ext;
            Path target = uploadDir.resolve(fileName);
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);

            Map<String, String> res = new HashMap<>();
            res.put("message", "Answer uploaded successfully");
            res.put("fileUrl", "/api/exams/submissions/" + fileName);
            return res;
        } catch (IOException io) {
            throw new RuntimeException("Failed to save answer file", io);
        }
    }

    private static String extensionOf(String fileName) {
        int idx = fileName.lastIndexOf('.');
        return idx >= 0 ? fileName.substring(idx) : "";
    }

    public List<Exam> getExamsForClass(Integer classId) {
        return examRepository.findByTuitionClassId(classId);
    }

    /**
     * Exams for classes this student is actively enrolled in. Students may only read their own schedule;
     * admins may read any student id.
     */
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getExamScheduleForStudent(Integer studentId) {
        User actor = currentUserOrThrow();
        if (actor.getRole() == Role.STUDENT) {
            Student me = studentRepository.findByUserId(actor.getId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Student profile not linked"));
            if (!Objects.equals(me.getId(), studentId)) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only view your own exam schedule");
            }
        } else if (actor.getRole() != Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not allowed to view this schedule");
        }

        List<Enrollment> enrollments = enrollmentRepository.findByStudentId(studentId);
        Set<Integer> seenExamIds = new HashSet<>();
        List<Map<String, Object>> rows = new ArrayList<>();
        for (Enrollment en : enrollments) {
            String st = en.getStatus();
            if (st != null && !"ACTIVE".equalsIgnoreCase(st.trim())) {
                continue;
            }
            TuitionClass tc = en.getTuitionClass();
            if (tc == null || tc.getId() == null) {
                continue;
            }
            for (Exam exam : examRepository.findByTuitionClassId(tc.getId())) {
                if (exam.getId() == null || !seenExamIds.add(exam.getId())) {
                    continue;
                }
                Map<String, Object> m = new HashMap<>();
                m.put("id", exam.getId());
                m.put("examName", exam.getExamName());
                m.put("examType", exam.getExamType());
                m.put("examDate", exam.getExamDate());
                m.put("totalMarks", exam.getTotalMarks());
                m.put("paperUrl", exam.getPaperUrl());
                m.put("classId", tc.getId());
                m.put("className", tc.getClassName());
                m.put("subject", tc.getSubject());
                m.put("grade", tc.getGrade());
                rows.add(m);
            }
        }
        rows.sort(Comparator.comparing(
                row -> (LocalDate) row.get("examDate"),
                Comparator.nullsLast(Comparator.naturalOrder())));
        return rows;
    }

    public ExamResult recordResult(ExamResult result) {
        if (result.getExam() == null || result.getExam().getId() == null
                || result.getStudent() == null || result.getStudent().getId() == null) {
            throw new IllegalArgumentException("exam id and student id are required");
        }
        Exam exam = examRepository.findById(result.getExam().getId())
                .orElseThrow(() -> new IllegalArgumentException("Exam not found"));
        Student student = studentRepository.findById(result.getStudent().getId())
                .orElseThrow(() -> new IllegalArgumentException("Student not found"));
        result.setExam(exam);
        result.setStudent(student);
        if (exam.getTotalMarks() != null && result.getMarksObtained() != null) {
            double pct = result.getMarksObtained() / exam.getTotalMarks() * 100;
            result.setGrade(gradeFromPercent(pct));
        }
        return examResultRepository.save(result);
    }

    /**
     * Letter grade from percentage (0–100). Bands: 85+ A+, 80–84 A, …, 40–44 D, 0–39 F.
     * Uses half-up rounding so scores align with whole-number mark scales.
     */
    private String gradeFromPercent(double pct) {
        if (Double.isNaN(pct) || pct < 0) {
            return "F";
        }
        if (pct > 100) {
            pct = 100;
        }
        int s = (int) Math.round(pct);
        s = Math.max(0, Math.min(100, s));
        if (s >= 85) return "A+";
        if (s >= 80) return "A";
        if (s >= 75) return "A-";
        if (s >= 70) return "B+";
        if (s >= 65) return "B";
        if (s >= 60) return "B-";
        if (s >= 55) return "C+";
        if (s >= 50) return "C";
        if (s >= 45) return "C-";
        if (s >= 40) return "D";
        return "F";
    }

    private static String displayNameForStudent(Student st) {
        if (st == null) {
            return null;
        }
        String first = Optional.ofNullable(st.getFirstName()).orElse("").trim();
        String last = Optional.ofNullable(st.getLastName()).orElse("").trim();
        String full = (first + " " + last).trim();
        if (!full.isEmpty()) {
            return full;
        }
        if (st.getUser() != null && st.getUser().getEmail() != null && !st.getUser().getEmail().isBlank()) {
            return st.getUser().getEmail().trim();
        }
        if (st.getId() != null) {
            return "Student " + st.getId();
        }
        return null;
    }

    public List<ExamResult> getStudentResults(Integer studentId) {
        return examResultRepository.findByStudentId(studentId);
    }

    public Map<String, Object> getPerformanceAnalytics(Integer studentId) {
        List<ExamResult> results = examResultRepository.findByStudentId(studentId);
        double avg = results.isEmpty() ? 0 : results.stream()
                .mapToDouble(r -> r.getMarksObtained() != null ? r.getMarksObtained() : 0).average().orElse(0);
        Map<String, Object> analytics = new HashMap<>();
        analytics.put("studentId", studentId);
        analytics.put("examResults", results);
        analytics.put("averageMarks", avg);
        analytics.put("examCount", results.size());
        return analytics;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getBatchRanking(Integer classId, Integer examId) {
        Exam exam = examRepository.findById(examId).orElse(null);
        if (exam == null || exam.getTuitionClass() == null
                || !Objects.equals(exam.getTuitionClass().getId(), classId)) {
            Map<String, Object> empty = new HashMap<>();
            empty.put("examId", examId);
            empty.put("classId", classId);
            empty.put("rankings", List.of());
            return empty;
        }

        List<ExamResult> results = examResultRepository.findByExamIdWithStudent(examId).stream()
                .filter(r -> r.getId() != null)
                .collect(Collectors.toMap(
                        ExamResult::getId,
                        r -> r,
                        (a, b) -> a,
                        LinkedHashMap::new))
                .values()
                .stream()
                .collect(Collectors.toList());
        List<Map<String, Object>> ranked = results.stream()
                .sorted(Comparator.comparing(ExamResult::getMarksObtained, Comparator.nullsLast(Comparator.reverseOrder())))
                .map(r -> {
                    Map<String, Object> m = new HashMap<>();
                    Integer resId = r.getId();
                    m.put("resultId", resId);
                    m.put("examResultId", resId);
                    m.put("id", resId);
                    Student st = r.getStudent();
                    if (st != null) {
                        m.put("studentId", st.getId());
                        String first = Optional.ofNullable(st.getFirstName()).orElse("").trim();
                        String last = Optional.ofNullable(st.getLastName()).orElse("").trim();
                        m.put("firstName", first.isEmpty() ? null : first);
                        m.put("lastName", last.isEmpty() ? null : last);
                        m.put("studentName", displayNameForStudent(st));
                    } else {
                        m.put("studentId", null);
                        m.put("firstName", null);
                        m.put("lastName", null);
                        m.put("studentName", null);
                    }
                    m.put("marksObtained", r.getMarksObtained());
                    Double mo = r.getMarksObtained();
                    Double tm = exam.getTotalMarks();
                    String displayGrade = (mo != null && tm != null && tm > 0)
                            ? gradeFromPercent(mo / tm * 100)
                            : r.getGrade();
                    m.put("grade", displayGrade);
                    return m;
                })
                .collect(Collectors.toList());
        Map<String, Object> batch = new HashMap<>();
        batch.put("examId", examId);
        batch.put("classId", classId);
        batch.put("rankings", ranked);
        return batch;
    }

    @Transactional
    public void deleteExamResultForActor(Integer resultId) {
        User actor = currentUserOrThrow();
        ExamResult er = examResultRepository.fetchByIdWithExamAndClass(resultId)
                .orElseThrow(() -> new IllegalArgumentException("Result not found"));
        Exam exam = er.getExam();
        if (exam == null || exam.getTuitionClass() == null) {
            throw new IllegalArgumentException("Invalid exam result");
        }
        assertTeacherOrAdminMayManageClassExams(actor, exam.getTuitionClass());
        examResultRepository.deleteById(resultId);
    }

    @Transactional
    public Exam updateExamForActor(Integer examId, Exam incoming) {
        User actor = currentUserOrThrow();
        Exam existing = examRepository.findById(examId)
                .orElseThrow(() -> new IllegalArgumentException("Exam not found"));
        if (existing.getTuitionClass() == null) {
            throw new IllegalArgumentException("Invalid exam");
        }
        assertTeacherOrAdminMayManageClassExams(actor, existing.getTuitionClass());
        if (incoming.getExamName() != null) {
            existing.setExamName(incoming.getExamName());
        }
        if (incoming.getExamType() != null) {
            existing.setExamType(incoming.getExamType());
        }
        if (incoming.getExamDate() != null) {
            existing.setExamDate(incoming.getExamDate());
        }
        if (incoming.getTotalMarks() != null) {
            existing.setTotalMarks(incoming.getTotalMarks());
        }
        return examRepository.save(existing);
    }

    @Transactional
    public void deleteExamForActor(Integer examId) {
        User actor = currentUserOrThrow();
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new IllegalArgumentException("Exam not found"));
        if (exam.getTuitionClass() == null) {
            throw new IllegalArgumentException("Invalid exam");
        }
        assertTeacherOrAdminMayManageClassExams(actor, exam.getTuitionClass());
        deletePaperFileIfPresent(exam.getPaperUrl());
        examResultRepository.deleteByExam_Id(examId);
        examRepository.deleteById(examId);
    }

    private void deletePaperFileIfPresent(String paperUrl) {
        if (paperUrl == null || paperUrl.isBlank()) {
            return;
        }
        int slash = paperUrl.lastIndexOf('/');
        if (slash < 0 || slash >= paperUrl.length() - 1) {
            return;
        }
        String fileName = paperUrl.substring(slash + 1);
        if (fileName.isBlank() || fileName.contains("..") || fileName.contains("/") || fileName.contains("\\")) {
            return;
        }
        Path base = Paths.get(System.getProperty("user.home"), "edumanage-pro", "exam-papers").normalize();
        Path target = base.resolve(fileName).normalize();
        if (!target.startsWith(base)) {
            return;
        }
        try {
            Files.deleteIfExists(target);
        } catch (IOException ignored) {
            // best-effort cleanup
        }
    }

    private static User currentUserOrThrow() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof User u)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Not authenticated");
        }
        return u;
    }

    private void assertTeacherOrAdminMayManageClassExams(User actor, TuitionClass tuitionClass) {
        if (actor.getRole() == Role.ADMIN) {
            return;
        }
        if (actor.getRole() != Role.TEACHER) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not allowed to manage exams for this class");
        }
        Teacher me = teacherRepository.findByUserId(actor.getId()).orElse(null);
        if (me == null) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Teacher profile is not linked to this account");
        }
        Teacher classTeacher = tuitionClass.getTeacher();
        if (classTeacher != null && !Objects.equals(me.getId(), classTeacher.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only manage exams for classes you teach");
        }
    }

    public Map<String, Object> getClassAnalytics(Integer classId) {
        List<Exam> exams = examRepository.findByTuitionClassId(classId);
        List<Map<String, Object>> examSummaries = new ArrayList<>();
        for (Exam exam : exams) {
            List<ExamResult> results = examResultRepository.findByExamId(exam.getId());
            double avg = results.isEmpty() ? 0 : results.stream()
                    .mapToDouble(r -> r.getMarksObtained() != null ? r.getMarksObtained() : 0).average().orElse(0);
            Map<String, Object> sum = new HashMap<>();
            sum.put("examId", exam.getId());
            sum.put("examName", exam.getExamName());
            sum.put("averageMarks", avg);
            sum.put("studentCount", results.size());
            examSummaries.add(sum);
        }
        Map<String, Object> analytics = new HashMap<>();
        analytics.put("classId", classId);
        analytics.put("examSummaries", examSummaries);
        return analytics;
    }
}
