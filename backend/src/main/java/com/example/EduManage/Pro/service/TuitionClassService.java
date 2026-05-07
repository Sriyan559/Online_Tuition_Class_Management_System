package com.example.EduManage.Pro.service;

import com.example.EduManage.Pro.model.TuitionClass;
import com.example.EduManage.Pro.repository.AttendanceRepository;
import com.example.EduManage.Pro.repository.AttendanceSessionRepository;
import com.example.EduManage.Pro.repository.BatchRepository;
import com.example.EduManage.Pro.repository.EnrollmentRepository;
import com.example.EduManage.Pro.repository.ExamRepository;
import com.example.EduManage.Pro.repository.ExamResultRepository;
import com.example.EduManage.Pro.repository.FeeStructureRepository;
import com.example.EduManage.Pro.repository.PaymentRepository;
import com.example.EduManage.Pro.repository.TimetableSlotRepository;
import com.example.EduManage.Pro.repository.TuitionClassRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TuitionClassService {

    private final TuitionClassRepository tuitionClassRepository;
    private final AttendanceRepository attendanceRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final ExamResultRepository examResultRepository;
    private final ExamRepository examRepository;
    private final AttendanceSessionRepository attendanceSessionRepository;
    private final PaymentRepository paymentRepository;
    private final FeeStructureRepository feeStructureRepository;
    private final BatchRepository batchRepository;
    private final TimetableSlotRepository timetableSlotRepository;

    public List<TuitionClass> getAllClasses() {
        return tuitionClassRepository.findAll();
    }

    public TuitionClass createClass(TuitionClass tuitionClass) {
        return tuitionClassRepository.save(tuitionClass);
    }

    public TuitionClass updateClass(Integer id, TuitionClass updatedClass) {
        return tuitionClassRepository.findById(id).map(existingClass -> {
            existingClass.setClassName(updatedClass.getClassName());
            existingClass.setSubject(updatedClass.getSubject());
            existingClass.setGrade(updatedClass.getGrade());
            existingClass.setTeacher(updatedClass.getTeacher());
            existingClass.setSchedule(updatedClass.getSchedule());
            existingClass.setMonthlyFee(updatedClass.getMonthlyFee());
            return tuitionClassRepository.save(existingClass);
        }).orElseThrow(() -> new RuntimeException("Class not found"));
    }

    @Transactional
    public void deleteClass(Integer id) {
        attendanceRepository.deleteByEnrollment_TuitionClass_Id(id);
        enrollmentRepository.deleteByTuitionClassId(id);
        examResultRepository.deleteByExam_TuitionClass_Id(id);
        examRepository.deleteByTuitionClassId(id);
        attendanceSessionRepository.deleteByTuitionClassId(id);
        paymentRepository.deleteByTuitionClassId(id);
        feeStructureRepository.deleteByTuitionClassId(id);
        batchRepository.deleteByTuitionClassId(id);
        timetableSlotRepository.deleteByTuitionClassId(id);
        tuitionClassRepository.deleteById(id);
    }
}
