package com.example.EduManage.Pro.controller;

import com.example.EduManage.Pro.model.Exam;
import com.example.EduManage.Pro.model.ExamResult;
import com.example.EduManage.Pro.service.ExamService;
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
import java.util.Objects;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/exams")
@RequiredArgsConstructor
public class ExamController {

    private final ExamService examService;

    @GetMapping("/class/{classId}")
    public ResponseEntity<List<Exam>> getExams(@PathVariable Integer classId) {
        return ResponseEntity.ok(examService.getExamsForClass(classId));
    }

    @GetMapping("/schedule/student/{studentId}")
    public ResponseEntity<List<Map<String, Object>>> getStudentExamSchedule(@PathVariable Integer studentId) {
        return ResponseEntity.ok(examService.getExamScheduleForStudent(studentId));
    }

    @PostMapping
    public ResponseEntity<Exam> createExam(@RequestBody Exam exam) {
        return ResponseEntity.ok(examService.createExam(exam));
    }

    @PutMapping("/{examId}")
    public ResponseEntity<Exam> updateExam(@PathVariable Integer examId, @RequestBody Exam exam) {
        return ResponseEntity.ok(examService.updateExamForActor(examId, exam));
    }

    /**
     * POST remove (same shape as {@code /{examId}/paper}) so proxies and static-resource handling
     * that mishandle DELETE or drop the id segment still work.
     */
    @PostMapping("/{examId}/remove")
    public ResponseEntity<Void> removeExam(@PathVariable Integer examId) {
        examService.deleteExamForActor(examId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/exam/{examId}")
    public ResponseEntity<Void> deleteExam(@PathVariable Integer examId) {
        examService.deleteExamForActor(examId);
        return ResponseEntity.noContent().build();
    }

    /** No {@code consumes} so a strict multipart check cannot fall through to the SPA GET mapping (405). */
    @PostMapping("/{examId}/paper")
    public ResponseEntity<Exam> uploadExamPaper(
            @PathVariable Integer examId,
            @RequestParam("file") MultipartFile file) {
        return ResponseEntity.ok(examService.uploadExamPaper(examId, file));
    }

    @PostMapping("/{examId}/submit")
    public ResponseEntity<Map<String, String>> submitStudentAnswer(
            @PathVariable Integer examId,
            @RequestParam("file") MultipartFile file) {
        return ResponseEntity.ok(examService.submitStudentAnswer(examId, file));
    }

    /** Download path is separate from upload so POST multipart is never confused with GET by path pattern. */
    @GetMapping({"/paper-files/{fileName:.+}", "/papers/{fileName:.+}"})
    public ResponseEntity<Resource> downloadExamPaper(@PathVariable String fileName) {
        Path file = Objects.requireNonNull(Paths.get(System.getProperty("user.home"), "edumanage-pro", "exam-papers", fileName).normalize());
        Resource resource = new FileSystemResource(file);
        if (!resource.exists()) return ResponseEntity.notFound().build();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + resource.getFilename() + "\"")
                .contentType(Objects.requireNonNull(MediaType.APPLICATION_OCTET_STREAM))
                .body(resource);
    }

    @GetMapping("/submissions/{fileName:.+}")
    public ResponseEntity<Resource> downloadStudentSubmission(@PathVariable String fileName) {
        Path file = Objects.requireNonNull(Paths.get(System.getProperty("user.home"), "edumanage-pro", "exam-submissions", fileName).normalize());
        Resource resource = new FileSystemResource(file);
        if (!resource.exists()) return ResponseEntity.notFound().build();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + resource.getFilename() + "\"")
                .contentType(Objects.requireNonNull(MediaType.APPLICATION_OCTET_STREAM))
                .body(resource);
    }
    
    @PostMapping("/results")
    public ResponseEntity<ExamResult> recordResult(@RequestBody ExamResult result) {
        return ResponseEntity.ok(examService.recordResult(result));
    }

    @GetMapping("/results/student/{studentId}")
    public ResponseEntity<List<ExamResult>> getStudentResults(@PathVariable Integer studentId) {
        return ResponseEntity.ok(examService.getStudentResults(studentId));
    }

    @GetMapping("/performance/student/{studentId}")
    public ResponseEntity<Map<String, Object>> getPerformanceAnalytics(@PathVariable Integer studentId) {
        return ResponseEntity.ok(examService.getPerformanceAnalytics(studentId));
    }

    @GetMapping("/batch-ranking/class/{classId}/exam/{examId}")
    public ResponseEntity<Map<String, Object>> getBatchRanking(
            @PathVariable Integer classId, @PathVariable Integer examId) {
        return ResponseEntity.ok(examService.getBatchRanking(classId, examId));
    }

    @DeleteMapping("/results/{resultId}")
    public ResponseEntity<Void> deleteExamResult(@PathVariable Integer resultId) {
        examService.deleteExamResultForActor(resultId);
        return ResponseEntity.noContent().build();
    }

    /** Explicit path so DELETE is never confused with {@code /results/student/{id}}. */
    @DeleteMapping("/batch-ranking/results/{resultId}")
    public ResponseEntity<Void> deleteRankingResult(@PathVariable Integer resultId) {
        examService.deleteExamResultForActor(resultId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/analytics/class/{classId}")
    public ResponseEntity<Map<String, Object>> getClassAnalytics(@PathVariable Integer classId) {
        return ResponseEntity.ok(examService.getClassAnalytics(classId));
    }
}
