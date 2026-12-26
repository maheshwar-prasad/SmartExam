package com.smartexam.academiccalendar.service.impl;

import com.smartexam.academiccalendar.dto.AcademicCalendarRequest;
import com.smartexam.academiccalendar.dto.AcademicCalendarResponse;
import com.smartexam.academiccalendar.entity.AcademicCalendar;
import com.smartexam.academiccalendar.mapper.AcademicCalendarMapper;
import com.smartexam.academiccalendar.repository.AcademicCalendarRepository;
import com.smartexam.academiccalendar.service.AcademicCalendarService;
import com.smartexam.academic.entity.AcademicSession;
import com.smartexam.academic.repository.AcademicSessionRepository;
import com.smartexam.organization.entity.Organization;
import com.smartexam.organization.repository.OrganizationRepository;
import com.smartexam.security.service.CurrentUserService;

import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
@Transactional
public class AcademicCalendarServiceImpl
        implements AcademicCalendarService {

    private final AcademicCalendarRepository calendarRepository;
    private final AcademicSessionRepository sessionRepository;
    private final OrganizationRepository organizationRepository;
    private final AcademicCalendarMapper mapper;
    private final CurrentUserService currentUserService;

    /*
     * CREATE EVENT
     */
    @Override
    public AcademicCalendarResponse create(
            AcademicCalendarRequest request) {

        Long organizationId =
                currentUserService.getOrganizationId();

        Organization organization = organizationRepository
                .findById(organizationId)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Organization not found: " + organizationId
                ));

        AcademicSession session = sessionRepository
                .findById(request.academicSessionId())
                .orElseThrow(() -> new EntityNotFoundException(
                        "Academic session not found: "
                                + request.academicSessionId()
                ));

        validateSessionOrganization(session, organizationId);

        validateDates(
                request.startDate(),
                request.endDate()
        );

        AcademicCalendar entity = new AcademicCalendar();

        entity.setOrganization(organization);
        entity.setAcademicSession(session);

        applyRequest(entity, request);

        return mapper.toResponse(
                calendarRepository.save(entity)
        );
    }

    /*
     * UPDATE EVENT
     */
    @Override
    public AcademicCalendarResponse update(
            Long id,
            AcademicCalendarRequest request) {

        Long organizationId =
                currentUserService.getOrganizationId();

        AcademicCalendar entity =
                findEntity(id, organizationId);

        AcademicSession session = sessionRepository
                .findById(request.academicSessionId())
                .orElseThrow(() -> new EntityNotFoundException(
                        "Academic session not found: "
                                + request.academicSessionId()
                ));

        validateSessionOrganization(session, organizationId);

        validateDates(
                request.startDate(),
                request.endDate()
        );

        entity.setAcademicSession(session);

        applyRequest(entity, request);

        return mapper.toResponse(
                calendarRepository.save(entity)
        );
    }

    /*
     * GET EVENT BY ID
     */
    @Override
    @Transactional(readOnly = true)
    public AcademicCalendarResponse getById(Long id) {

        Long organizationId =
                currentUserService.getOrganizationId();

        return mapper.toResponse(
                findEntity(id, organizationId)
        );
    }

    /*
     * GET ALL EVENTS
     *
     * Returns events belonging to the logged-in organization only.
     */
    @Override
    @Transactional(readOnly = true)
    public List<AcademicCalendarResponse> getAll() {

        Long organizationId =
                currentUserService.getOrganizationId();

        return getOrganizationEvents(organizationId);
    }

    /*
     * GET EVENTS BY ORGANIZATION
     *
     * The supplied organizationId is intentionally ignored.
     */
    @Override
    @Transactional(readOnly = true)
    public List<AcademicCalendarResponse> getByOrganization(
            Long organizationId) {

        Long currentOrganizationId =
                currentUserService.getOrganizationId();

        return getOrganizationEvents(currentOrganizationId);
    }

    /*
     * GET ACTIVE EVENTS
     */
    @Override
    @Transactional(readOnly = true)
    public List<AcademicCalendarResponse> getActiveByOrganization(
            Long organizationId) {

        Long currentOrganizationId =
                currentUserService.getOrganizationId();

        return calendarRepository
                .findByOrganization_IdAndActiveTrueOrderByStartDateAsc(
                        currentOrganizationId
                )
                .stream()
                .map(mapper::toResponse)
                .toList();
    }

    /*
     * GET EVENTS BY ACADEMIC SESSION
     */
    @Override
    @Transactional(readOnly = true)
    public List<AcademicCalendarResponse> getByAcademicSession(
            Long sessionId) {

        Long organizationId =
                currentUserService.getOrganizationId();

        AcademicSession session = sessionRepository
                .findById(sessionId)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Academic session not found: " + sessionId
                ));

        validateSessionOrganization(session, organizationId);

        return calendarRepository
                .findByAcademicSession_IdAndOrganization_IdOrderByStartDateAsc(
                        sessionId,
                        organizationId
                )
                .stream()
                .map(mapper::toResponse)
                .toList();
    }

    /*
     * GET EVENTS BY DATE RANGE
     */
    @Override
    @Transactional(readOnly = true)
    public List<AcademicCalendarResponse> getByDateRange(
            Long organizationId,
            LocalDate startDate,
            LocalDate endDate) {

        Long currentOrganizationId =
                currentUserService.getOrganizationId();

        validateDates(startDate, endDate);

        return calendarRepository
                .findByOrganization_IdAndStartDateLessThanEqualAndEndDateGreaterThanEqualOrderByStartDateAsc(
                        currentOrganizationId,
                        endDate,
                        startDate
                )
                .stream()
                .map(mapper::toResponse)
                .toList();
    }

    /*
     * GET EVENTS BY TYPE
     */
    @Override
    @Transactional(readOnly = true)
    public List<AcademicCalendarResponse> getByEventType(
            Long organizationId,
            String eventType) {

        Long currentOrganizationId =
                currentUserService.getOrganizationId();

        return calendarRepository
                .findByOrganization_IdAndEventTypeOrderByStartDateAsc(
                        currentOrganizationId,
                        normalizeEventType(eventType)
                )
                .stream()
                .map(mapper::toResponse)
                .toList();
    }

    /*
     * ACTIVATE EVENT
     */
    @Override
    public AcademicCalendarResponse activate(Long id) {

        Long organizationId =
                currentUserService.getOrganizationId();

        AcademicCalendar entity =
                findEntity(id, organizationId);

        entity.setActive(true);

        return mapper.toResponse(
                calendarRepository.save(entity)
        );
    }

    /*
     * DEACTIVATE EVENT
     */
    @Override
    public AcademicCalendarResponse deactivate(Long id) {

        Long organizationId =
                currentUserService.getOrganizationId();

        AcademicCalendar entity =
                findEntity(id, organizationId);

        entity.setActive(false);

        return mapper.toResponse(
                calendarRepository.save(entity)
        );
    }

    /*
     * DELETE EVENT
     */
    @Override
    public void delete(Long id) {

        Long organizationId =
                currentUserService.getOrganizationId();

        AcademicCalendar entity =
                findEntity(id, organizationId);

        calendarRepository.delete(entity);
    }

    /*
     * PRIVATE HELPER METHODS
     */

    private List<AcademicCalendarResponse> getOrganizationEvents(
            Long organizationId) {

        return calendarRepository
                .findByOrganization_IdOrderByStartDateAsc(
                        organizationId
                )
                .stream()
                .map(mapper::toResponse)
                .toList();
    }

    private AcademicCalendar findEntity(
            Long id,
            Long organizationId) {

        return calendarRepository
                .findByIdAndOrganization_Id(id, organizationId)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Academic calendar event not found: " + id
                ));
    }

    private void applyRequest(
            AcademicCalendar entity,
            AcademicCalendarRequest request) {

        entity.setTitle(request.title());

        entity.setEventType(
                normalizeEventType(request.eventType())
        );

        entity.setStartDate(request.startDate());
        entity.setEndDate(request.endDate());
        entity.setDescription(request.description());
        entity.setLocation(request.location());
        entity.setAllDay(request.allDay());
        entity.setActive(request.active());
    }

    private void validateSessionOrganization(
            AcademicSession session,
            Long organizationId) {

        if (session.getOrganization() == null
                || !session.getOrganization().getId()
                .equals(organizationId)) {

            throw new IllegalArgumentException(
                    "Academic session does not belong to your organization"
            );
        }
    }

    private void validateDates(
            LocalDate startDate,
            LocalDate endDate) {

        if (startDate == null || endDate == null) {
            throw new IllegalArgumentException(
                    "Start date and end date are required"
            );
        }

        if (endDate.isBefore(startDate)) {
            throw new IllegalArgumentException(
                    "End date cannot be before start date"
            );
        }
    }

    private String normalizeEventType(String eventType) {

        if (eventType == null || eventType.isBlank()) {
            throw new IllegalArgumentException(
                    "Event type is required"
            );
        }

        return eventType.trim().toUpperCase(Locale.ROOT);
    }
}