package com.smartexam.fees.assignment.service;

import com.smartexam.fees.assignment.dto.EligibleStudentResponse;
import com.smartexam.fees.assignment.dto.StudentFeeAssignmentRequest;
import com.smartexam.fees.assignment.dto.StudentFeeAssignmentResponse;

import java.util.List;

public interface StudentFeeAssignmentService {
    List<EligibleStudentResponse> getEligibleStudents(Long academicSessionId, Long classRoomId, Long sectionId);
    List<StudentFeeAssignmentResponse> getAll();
    List<StudentFeeAssignmentResponse> assign(StudentFeeAssignmentRequest request);
}
