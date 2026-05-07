package com.example.EduManage.Pro.service;

import com.example.EduManage.Pro.model.Branch;
import com.example.EduManage.Pro.model.TimetableSlot;
import com.example.EduManage.Pro.model.TuitionClass;
import com.example.EduManage.Pro.repository.BranchRepository;
import com.example.EduManage.Pro.repository.TimetableSlotRepository;
import com.example.EduManage.Pro.repository.TuitionClassRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class TimetableService {

    private final TimetableSlotRepository timetableSlotRepository;
    private final BranchRepository branchRepository;
    private final TuitionClassRepository tuitionClassRepository;

    @NonNull
    public List<TimetableSlot> getTimetableForClass(@NonNull Integer classId) {
        return Objects.requireNonNull(timetableSlotRepository.findByTuitionClassId(classId));
    }

    @NonNull
    public List<TimetableSlot> getTimetableForBranch(@NonNull Integer branchId) {
        return Objects.requireNonNull(timetableSlotRepository.findByBranchId(branchId));
    }

    @NonNull
    public TimetableSlot createSlot(@NonNull TimetableSlot slot) {
        return Objects.requireNonNull(timetableSlotRepository.save(slot));
    }

    public void deleteSlot(@NonNull Integer slotId) {
        timetableSlotRepository.deleteById(slotId);
    }

    @NonNull
    public Map<String, Object> getTeacherWorkload(@NonNull Integer teacherId) {
        List<TuitionClass> classes = tuitionClassRepository.findByTeacher_Id(teacherId);
        int totalSlots = 0;
        for (TuitionClass tc : classes) {
            Integer cid = tc.getId();
            if (cid != null) {
                totalSlots += timetableSlotRepository.findByTuitionClassId(cid).size();
            }
        }
        Map<String, Object> workload = new HashMap<>();
        workload.put("teacherId", teacherId);
        workload.put("classCount", classes.size());
        workload.put("slotCount", totalSlots);
        workload.put("classes", classes);
        return workload;
    }

    @NonNull
    public List<Branch> getAllBranches() {
        return Objects.requireNonNull(branchRepository.findAll());
    }

    @NonNull
    public Branch createBranch(@NonNull Branch branch) {
        return Objects.requireNonNull(branchRepository.save(branch));
    }

    @NonNull
    public List<TimetableSlot> getAllSlots() {
        return Objects.requireNonNull(timetableSlotRepository.findAll());
    }

    @Transactional(readOnly = true)
    @NonNull
    public List<TimetableSlot> getTeacherScheduleSlots(@NonNull Integer teacherId) {
        return Objects.requireNonNull(timetableSlotRepository.findSlotsByTeacherId(teacherId));
    }
}
