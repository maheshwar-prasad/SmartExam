package com.smartexam.studentenrollment.service.impl;

import com.smartexam.academic.entity.AcademicSession;
import com.smartexam.academic.repository.AcademicSessionRepository;
import com.smartexam.classroom.entity.ClassRoom;
import com.smartexam.classroom.repository.ClassRoomRepository;
import com.smartexam.common.exception.BusinessException;
import com.smartexam.common.exception.DuplicateResourceException;
import com.smartexam.common.exception.ResourceNotFoundException;
import com.smartexam.section.entity.Section;
import com.smartexam.security.service.CurrentUserService;
import com.smartexam.student.entity.Student;
import com.smartexam.section.repository.SectionRepository;
import com.smartexam.student.repository.StudentRepository;
import com.smartexam.studentenrollment.dto.StudentEnrollmentRequest;
import com.smartexam.studentenrollment.dto.StudentEnrollmentResponse;
import com.smartexam.studentenrollment.dto.StudentEnrollmentSearchRequest;
import com.smartexam.studentenrollment.dto.StudentEnrollmentUpdateRequest;
import com.smartexam.studentenrollment.entity.StudentEnrollment;
import com.smartexam.studentenrollment.mapper.StudentEnrollmentMapper;
import com.smartexam.studentenrollment.repository.StudentEnrollmentRepository;
import com.smartexam.studentenrollment.service.StudentEnrollmentService;
import com.smartexam.studentenrollment.specification.StudentEnrollmentSpecification;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class StudentEnrollmentServiceImpl
        implements StudentEnrollmentService {

    private final StudentEnrollmentRepository repository;
    private final StudentEnrollmentMapper mapper;

    private final StudentRepository studentRepository;
    private final AcademicSessionRepository academicSessionRepository;
    private final ClassRoomRepository classRoomRepository;
    private final SectionRepository sectionRepository;
    private final CurrentUserService currentUserService;

    //    @Override
    //    public StudentEnrollmentResponse create(StudentEnrollmentRequest request) {
    //
    //        log.info("Creating Student Enrollment : StudentId={}", request.getStudentId());
    //
    //        // Duplicate Student Enrollment Validation
    //        if (repository.existsByStudentIdAndAcademicSessionId(
    //                request.getStudentId(),
    //                request.getAcademicSessionId())) {
    //
    //            throw new DuplicateResourceException(
    //                    "Student Enrollment",
    //                    "Student is already enrolled in the selected Academic Session.");
    //        }
    //
    //        // Duplicate Roll Number Validation
    //        if (repository.existsByRollNoAndClassRoomIdAndSectionIdAndAcademicSessionId(
    //                request.getRollNo(),
    //                request.getClassRoomId(),
    //                request.getSectionId(),
    //                request.getAcademicSessionId())) {
    //
    //            throw new DuplicateResourceException(
    //                    "Roll Number",
    //                    "Roll Number already exists.");
    //        }
    //
    //        Student student = studentRepository.findById(request.getStudentId())
    //                .orElseThrow(() ->
    //                        new ResourceNotFoundException(
    //                                "Student",
    //                                request.getStudentId()));
    //
    //        AcademicSession session = academicSessionRepository
    //                .findById(request.getAcademicSessionId())
    //                .orElseThrow(() ->
    //                        new ResourceNotFoundException(
    //                                "Academic Session",
    //                                request.getAcademicSessionId()));
    //
    //        ClassRoom classRoom = classRoomRepository
    //                .findById(request.getClassRoomId())
    //                .orElseThrow(() ->
    //                        new ResourceNotFoundException(
    //                                "Class Room",
    //                                request.getClassRoomId()));
    //
    //        Section section = sectionRepository
    //                .findById(request.getSectionId())
    //                .orElseThrow(() ->
    //                        new ResourceNotFoundException(
    //                                "Section",
    //                                request.getSectionId()));
    //
    //        // Organization Validation
    //        if (!student.getOrganization().getId()
    //                .equals(session.getOrganization().getId())) {
    //
    //            throw new BusinessException(
    //                    "Student and Academic Session belong to different organizations.");
    //        }
    //
    //        if (!student.getOrganization().getId()
    //                .equals(classRoom.getOrganization().getId())) {
    //
    //            throw new BusinessException(
    //                    "Student and Class Room belong to different organizations.");
    //        }
    //
    //        if (!student.getOrganization().getId()
    //                .equals(section.getOrganization().getId())) {
    //
    //            throw new BusinessException(
    //                    "Student and Section belong to different organizations.");
    //        }
    //
    //        // Section Validation
    //        if (!section.getClassRoom().getId()
    //                .equals(classRoom.getId())) {
    //
    //            throw new BusinessException(
    //                    "Section does not belong to the selected Class Room.");
    //        }
    //
    //        StudentEnrollment enrollment = mapper.toEntity(request);
    //
    //        enrollment.setStudent(student);
    //        enrollment.setAcademicSession(session);
    //        enrollment.setClassRoom(classRoom);
    //        enrollment.setSection(section);
    //        enrollment.setActive(true);
    //
    //        StudentEnrollment saved = repository.save(enrollment);
    //
    //        log.info("Student Enrollment Created : {}", saved.getId());
    //
    //        return mapper.toResponse(saved);
    //    }

    @Override
    public StudentEnrollmentResponse create(StudentEnrollmentRequest request) {

        log.info("Creating Student Enrollment : StudentId={}",
                request.getStudentId());

        // 1. Get logged-in user's organization
        Long organizationId = currentUserService.getOrganizationId();

        // 2. Fetch Student
        Student student = studentRepository.findById(request.getStudentId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Student",
                                request.getStudentId()));

        // 3. Fetch Academic Session
        AcademicSession session = academicSessionRepository
                .findById(request.getAcademicSessionId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Academic Session",
                                request.getAcademicSessionId()));

        // 4. Fetch Class Room
        ClassRoom classRoom = classRoomRepository
                .findById(request.getClassRoomId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Class Room",
                                request.getClassRoomId()));

        // 5. Fetch Section
        Section section = sectionRepository
                .findById(request.getSectionId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Section",
                                request.getSectionId()));

        // 6. Validate all resources belong to logged-in organization
        if (!organizationId.equals(student.getOrganization().getId())
                || !organizationId.equals(session.getOrganization().getId())
                || !organizationId.equals(classRoom.getOrganization().getId())
                || !organizationId.equals(section.getOrganization().getId())) {

            throw new ResourceNotFoundException(
                    "Enrollment resources",
                    request.getStudentId());
        }

        // 7. Validate Section belongs to selected Class Room
        if (!section.getClassRoom().getId().equals(classRoom.getId())) {
            throw new BusinessException(
                    "Section does not belong to the selected Class Room.");
        }

        // 8. Validate duplicate Student Enrollment
        if (repository.existsByStudentIdAndAcademicSessionId(
                request.getStudentId(),
                request.getAcademicSessionId())) {

            throw new DuplicateResourceException(
                    "Student Enrollment",
                    "Student is already enrolled in the selected Academic Session.");
        }

        // 9. Validate duplicate Roll Number
        if (repository.existsByRollNoAndClassRoomIdAndSectionIdAndAcademicSessionId(
                request.getRollNo(),
                request.getClassRoomId(),
                request.getSectionId(),
                request.getAcademicSessionId())) {

            throw new DuplicateResourceException(
                    "Roll Number",
                    "Roll Number already exists.");
        }

        // 10. Create Enrollment
        StudentEnrollment enrollment = mapper.toEntity(request);

        enrollment.setStudent(student);
        enrollment.setAcademicSession(session);
        enrollment.setClassRoom(classRoom);
        enrollment.setSection(section);
        enrollment.setActive(true);

        // 11. Save
        StudentEnrollment saved = repository.save(enrollment);

        log.info("Student Enrollment Created : {}", saved.getId());

        return mapper.toResponse(saved);
    }


    //    @Override
    //    public StudentEnrollmentResponse update(
    //            Long id,
    //            StudentEnrollmentUpdateRequest request) {
    //
    //        log.info("Updating Student Enrollment : {}", id);
    //
    //        StudentEnrollment enrollment = repository.findById(id)
    //                .orElseThrow(() ->
    //                        new ResourceNotFoundException(
    //                                "Student Enrollment",
    //                                id));
    //
    //        Student student = enrollment.getStudent();
    //        AcademicSession session = enrollment.getAcademicSession();
    //        ClassRoom classRoom = enrollment.getClassRoom();
    //        Section section = enrollment.getSection();
    //
    //        // Update Student
    //        if (request.getStudentId() != null) {
    //
    //            student = studentRepository.findById(request.getStudentId())
    //                    .orElseThrow(() ->
    //                            new ResourceNotFoundException(
    //                                    "Student",
    //                                    request.getStudentId()));
    //        }
    //
    //        // Update Academic Session
    //        if (request.getAcademicSessionId() != null) {
    //
    //            session = academicSessionRepository.findById(
    //                            request.getAcademicSessionId())
    //                    .orElseThrow(() ->
    //                            new ResourceNotFoundException(
    //                                    "Academic Session",
    //                                    request.getAcademicSessionId()));
    //        }
    //
    //        // Update Class Room
    //        if (request.getClassRoomId() != null) {
    //
    //            classRoom = classRoomRepository.findById(
    //                            request.getClassRoomId())
    //                    .orElseThrow(() ->
    //                            new ResourceNotFoundException(
    //                                    "Class Room",
    //                                    request.getClassRoomId()));
    //        }
    //
    //        // Update Section
    //        if (request.getSectionId() != null) {
    //
    //            section = sectionRepository.findById(
    //                            request.getSectionId())
    //                    .orElseThrow(() ->
    //                            new ResourceNotFoundException(
    //                                    "Section",
    //                                    request.getSectionId()));
    //        }
    //
    //        // Duplicate Student Enrollment Validation
    //        if (repository.existsByStudentIdAndAcademicSessionIdAndIdNot(
    //                student.getId(),
    //                session.getId(),
    //                id)) {
    //
    //            throw new DuplicateResourceException(
    //                    "Student Enrollment",
    //                    "Student is already enrolled in the selected Academic Session.");
    //        }
    //
    //        // Roll Number Validation
    //        String rollNo = request.getRollNo() != null
    //                ? request.getRollNo()
    //                : enrollment.getRollNo();
    //
    //        if (repository.existsByRollNoAndClassRoomIdAndSectionIdAndAcademicSessionIdAndIdNot(
    //                rollNo,
    //                classRoom.getId(),
    //                section.getId(),
    //                session.getId(),
    //                id)) {
    //
    //            throw new DuplicateResourceException(
    //                    "Roll Number",
    //                    "Roll Number already exists.");
    //        }
    //
    //        // Organization Validation
    //        if (!student.getOrganization().getId()
    //                .equals(session.getOrganization().getId())) {
    //
    //            throw new BusinessException(
    //                    "Student and Academic Session belong to different organizations.");
    //        }
    //
    //        if (!student.getOrganization().getId()
    //                .equals(classRoom.getOrganization().getId())) {
    //
    //            throw new BusinessException(
    //                    "Student and Class Room belong to different organizations.");
    //        }
    //
    //        if (!student.getOrganization().getId()
    //                .equals(section.getOrganization().getId())) {
    //
    //            throw new BusinessException(
    //                    "Student and Section belong to different organizations.");
    //        }
    //
    //        // Section Validation
    //        if (!section.getClassRoom().getId()
    //                .equals(classRoom.getId())) {
    //
    //            throw new BusinessException(
    //                    "Section does not belong to the selected Class Room.");
    //        }
    //
    //        // Partial Update
    //        mapper.updateEntity(request, enrollment);
    //
    //        enrollment.setStudent(student);
    //        enrollment.setAcademicSession(session);
    //        enrollment.setClassRoom(classRoom);
    //        enrollment.setSection(section);
    //
    //        StudentEnrollment updated = repository.save(enrollment);
    //
    //        log.info("Student Enrollment Updated : {}", updated.getId());
    //
    //        return mapper.toResponse(updated);
    //    }

    @Override
    public StudentEnrollmentResponse update(
            Long id,
            StudentEnrollmentUpdateRequest request) {

        log.info("Updating Student Enrollment : {}", id);


        StudentEnrollment enrollment = getEnrollmentForCurrentUser(id);
        Long organizationId = currentUserService.isSuperAdmin()
                ? enrollment.getAcademicSession().getOrganization().getId()
                : currentUserService.getOrganizationId();

        Student student = enrollment.getStudent();
        AcademicSession session = enrollment.getAcademicSession();
        ClassRoom classRoom = enrollment.getClassRoom();
        Section section = enrollment.getSection();

        // Update student if supplied
        if (request.getStudentId() != null) {
            student = studentRepository.findById(request.getStudentId())
                    .orElseThrow(() ->
                            new ResourceNotFoundException("Student", request.getStudentId()));
        }

        // Update academic session if supplied
        if (request.getAcademicSessionId() != null) {
            session = academicSessionRepository.findById(request.getAcademicSessionId())
                    .orElseThrow(() ->
                            new ResourceNotFoundException(
                                    "Academic Session", request.getAcademicSessionId()));
        }

        // Update classroom if supplied
        if (request.getClassRoomId() != null) {
            classRoom = classRoomRepository.findById(request.getClassRoomId())
                    .orElseThrow(() ->
                            new ResourceNotFoundException(
                                    "Class Room", request.getClassRoomId()));
        }

        // Update section if supplied
        if (request.getSectionId() != null) {
            section = sectionRepository.findById(request.getSectionId())
                    .orElseThrow(() ->
                            new ResourceNotFoundException(
                                    "Section", request.getSectionId()));
        }

        // Validate all resources belong to logged-in organization
        if (!organizationId.equals(student.getOrganization().getId())
                || !organizationId.equals(session.getOrganization().getId())
                || !organizationId.equals(classRoom.getOrganization().getId())
                || !organizationId.equals(section.getOrganization().getId())) {

            throw new ResourceNotFoundException("Enrollment resources", id);
        }

        // Validate section belongs to selected classroom
        if (!section.getClassRoom().getId().equals(classRoom.getId())) {
            throw new BusinessException(
                    "Section does not belong to the selected Class Room.");
        }

        // Duplicate enrollment validation
        if (repository.existsByStudentIdAndAcademicSessionIdAndIdNot(
                student.getId(), session.getId(), id)) {

            throw new DuplicateResourceException(
                    "Student Enrollment",
                    "Student is already enrolled in the selected Academic Session.");
        }

        String rollNo = request.getRollNo() != null
                ? request.getRollNo()
                : enrollment.getRollNo();

        // Duplicate roll number validation
        if (repository.existsByRollNoAndClassRoomIdAndSectionIdAndAcademicSessionIdAndIdNot(
                rollNo,
                classRoom.getId(),
                section.getId(),
                session.getId(),
                id)) {

            throw new DuplicateResourceException(
                    "Roll Number",
                    "Roll Number already exists.");
        }

        mapper.updateEntity(request, enrollment);

        enrollment.setStudent(student);
        enrollment.setAcademicSession(session);
        enrollment.setClassRoom(classRoom);
        enrollment.setSection(section);

        StudentEnrollment updated = repository.save(enrollment);

        log.info("Student Enrollment Updated : {}", updated.getId());

        return mapper.toResponse(updated);
    }



    @Override
    @Transactional(readOnly = true)
    public StudentEnrollmentResponse getById(Long id) {

        log.info("Fetching Student Enrollment : {}", id);

        StudentEnrollment enrollment;

        if (currentUserService.isSuperAdmin()) {

            enrollment = repository.findById(id)
                    .orElseThrow(() ->
                            new ResourceNotFoundException(
                                    "Student Enrollment", id));

        } else {

            enrollment = repository.findByIdAndOrganizationId(
                            id,
                            currentUserService.getOrganizationId())
                    .orElseThrow(() ->
                            new ResourceNotFoundException(
                                    "Student Enrollment", id));
        }

        return mapper.toResponse(enrollment);
    }


    @Override
    @Transactional(readOnly = true)
    public List<StudentEnrollmentResponse> getAll() {

        log.info("Fetching all Student Enrollments");

        List<StudentEnrollment> enrollments;

        // Super Admin can access all organizations
        if (currentUserService.isSuperAdmin()) {
            enrollments = repository.findAll();
        } else {
            // Organization Admin can access only its organization
            enrollments = repository.findAllByOrganizationId(
                    currentUserService.getOrganizationId());
        }

        return mapper.toResponseList(enrollments);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<StudentEnrollmentResponse> getAll(
            int page,
            int size,
            String sortBy,
            String direction) {

        log.info("Fetching Student Enrollments with pagination");

        Sort sort = direction.equalsIgnoreCase("DESC")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);

        Page<StudentEnrollment> enrollments;

        if (currentUserService.isSuperAdmin()) {
            enrollments = repository.findAll(pageable);
        } else {
            enrollments = repository.findPageByOrganizationId(
                    currentUserService.getOrganizationId(),
                    pageable);
        }

        return enrollments.map(mapper::toResponse);
    }



    @Override
    @Transactional(readOnly = true)
    public Page<StudentEnrollmentResponse> search(
            StudentEnrollmentSearchRequest request) {

        log.info("Searching Student Enrollments");

        Specification<StudentEnrollment> specification =
                StudentEnrollmentSpecification.hasKeyword(request.getKeyword())
                        .and(StudentEnrollmentSpecification.hasStudent(request.getStudentId()))
                        .and(StudentEnrollmentSpecification.hasAcademicSession(request.getAcademicSessionId()))
                        .and(StudentEnrollmentSpecification.hasClassRoom(request.getClassRoomId()))
                        .and(StudentEnrollmentSpecification.hasSection(request.getSectionId()))
                        .and(StudentEnrollmentSpecification.hasEnrollmentStatus(request.getEnrollmentStatus()))
                        .and(StudentEnrollmentSpecification.isActive(request.getActive()));

        // Apply organization filter for non-Super Admin users
        if (!currentUserService.isSuperAdmin()) {

            Long organizationId = currentUserService.getOrganizationId();

            specification = specification.and(
                    (root, query, criteriaBuilder) ->
                            criteriaBuilder.equal(
                                    root.get("academicSession")
                                            .get("organization")
                                            .get("id"),
                                    organizationId
                            )
            );
        }

        Sort sort = request.getDirection().equalsIgnoreCase("DESC")
                ? Sort.by(request.getSortBy()).descending()
                : Sort.by(request.getSortBy()).ascending();

        Pageable pageable = PageRequest.of(
                request.getPage(),
                request.getSize(),
                sort
        );

        return repository.findAll(specification, pageable)
                .map(mapper::toResponse);
    }



    @Override
    public StudentEnrollmentResponse activate(Long id) {

        log.info("Activating Student Enrollment : {}", id);

        StudentEnrollment enrollment = getEnrollmentForCurrentUser(id);

        enrollment.setActive(true);

        StudentEnrollment updated = repository.save(enrollment);

        return mapper.toResponse(updated);
    }



    @Override
    public StudentEnrollmentResponse deactivate(Long id) {

        log.info("Deactivating Student Enrollment : {}", id);

        StudentEnrollment enrollment = getEnrollmentForCurrentUser(id);

        enrollment.setActive(false);

        StudentEnrollment updated = repository.save(enrollment);

        return mapper.toResponse(updated);
    }



    @Override
    public void delete(Long id) {

        log.info("Deleting Student Enrollment : {}", id);

        StudentEnrollment enrollment = getEnrollmentForCurrentUser(id);

        // Soft delete
        enrollment.setActive(false);

        repository.save(enrollment);
    }



    private StudentEnrollment getEnrollmentForCurrentUser(Long id) {

        if (currentUserService.isSuperAdmin()) {
            return repository.findById(id)
                    .orElseThrow(() ->
                            new ResourceNotFoundException(
                                    "Student Enrollment", id));
        }

        return repository.findByIdAndOrganizationId(
                        id,
                        currentUserService.getOrganizationId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Student Enrollment", id));
    }

}