package com.example.EduManage.Pro.repository;

import com.example.EduManage.Pro.model.TimetableSlot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TimetableSlotRepository extends JpaRepository<TimetableSlot, Integer> {
    void deleteByTuitionClassId(Integer classId);

    List<TimetableSlot> findByTuitionClassId(Integer classId);
    List<TimetableSlot> findByBranchId(Integer branchId);
    List<TimetableSlot> findByTuitionClass_Teacher_IdAndDayOfWeek(Integer teacherId, Integer dayOfWeek);

    @Query("SELECT s FROM TimetableSlot s WHERE s.tuitionClass.teacher.id = :teacherId")
    List<TimetableSlot> findSlotsByTeacherId(@Param("teacherId") Integer teacherId);

    default List<TimetableSlot> findByTuitionClass_Teacher_Id(Integer teacherId) {
        return findSlotsByTeacherId(teacherId);
    }
}
