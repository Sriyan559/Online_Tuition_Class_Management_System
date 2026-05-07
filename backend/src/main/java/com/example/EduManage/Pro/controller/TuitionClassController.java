package com.example.EduManage.Pro.controller;

import com.example.EduManage.Pro.model.TuitionClass;
import com.example.EduManage.Pro.service.TuitionClassService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/classes")
@RequiredArgsConstructor
public class TuitionClassController {

    private final TuitionClassService tuitionClassService;

    @GetMapping
    public ResponseEntity<List<TuitionClass>> getAllClasses() {
        return ResponseEntity.ok(tuitionClassService.getAllClasses());
    }

    @PostMapping
    public ResponseEntity<TuitionClass> createClass(@RequestBody TuitionClass tuitionClass) {
        return ResponseEntity.ok(tuitionClassService.createClass(tuitionClass));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TuitionClass> updateClass(@PathVariable Integer id, @RequestBody TuitionClass tuitionClass) {
        return ResponseEntity.ok(tuitionClassService.updateClass(id, tuitionClass));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteClass(@PathVariable Integer id) {
        tuitionClassService.deleteClass(id);
        return ResponseEntity.noContent().build();
    }
}
