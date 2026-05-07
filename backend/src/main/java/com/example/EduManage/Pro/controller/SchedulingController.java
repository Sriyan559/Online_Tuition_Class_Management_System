package com.example.EduManage.Pro.controller;

import com.example.EduManage.Pro.model.Branch;
import com.example.EduManage.Pro.model.TimetableSlot;
import com.example.EduManage.Pro.service.TimetableService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/scheduling")
@RequiredArgsConstructor
public class SchedulingController {

    private final TimetableService timetableService;

    @GetMapping("/timetable/class/{classId}")
    public ResponseEntity<List<TimetableSlot>> getTimetableForClass(@PathVariable Integer classId) {
        return ResponseEntity.ok(timetableService.getTimetableForClass(classId));
    }

    @GetMapping("/timetable/branch/{branchId}")
    public ResponseEntity<List<TimetableSlot>> getTimetableForBranch(@PathVariable Integer branchId) {
        return ResponseEntity.ok(timetableService.getTimetableForBranch(branchId));
    }

    @PostMapping("/slots")
    public ResponseEntity<TimetableSlot> createSlot(@RequestBody TimetableSlot slot) {
        return ResponseEntity.ok(timetableService.createSlot(slot));
    }

    @GetMapping("/slots")
    public ResponseEntity<List<TimetableSlot>> getAllSlots() {
        return ResponseEntity.ok(timetableService.getAllSlots());
    }

    @DeleteMapping("/slots/{id}")
    public ResponseEntity<Void> deleteSlot(@PathVariable Integer id) {
        timetableService.deleteSlot(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/slots/teacher/{teacherId}")
    public ResponseEntity<List<TimetableSlot>> getSlotsForTeacher(@PathVariable Integer teacherId) {
        return ResponseEntity.ok(timetableService.getTeacherScheduleSlots(teacherId));
    }

    @GetMapping("/workload/teacher/{teacherId}")
    public ResponseEntity<Map<String, Object>> getTeacherWorkload(@PathVariable Integer teacherId) {
        return ResponseEntity.ok(timetableService.getTeacherWorkload(teacherId));
    }

    @GetMapping("/branches")
    public ResponseEntity<List<Branch>> getAllBranches() {
        return ResponseEntity.ok(timetableService.getAllBranches());
    }

    @PostMapping("/branches")
    public ResponseEntity<Branch> createBranch(@RequestBody Branch branch) {
        return ResponseEntity.ok(timetableService.createBranch(branch));
    }
}
