
-- =========================================================
-- V18: TIMETABLE CONFIGURATION
-- =========================================================

CREATE TABLE timetable_configurations (
    id BIGINT NOT NULL AUTO_INCREMENT,

    organization_id BIGINT NOT NULL,
    academic_session_id BIGINT NOT NULL,

    school_start_time TIME NOT NULL,
    school_end_time TIME NOT NULL,

    period_duration_minutes INT NOT NULL DEFAULT 40,
    max_periods_per_day INT NOT NULL DEFAULT 8,

    working_days VARCHAR(100) NOT NULL,

    active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT NULL,

    PRIMARY KEY (id),

    CONSTRAINT uk_timetable_config_org_session
        UNIQUE (organization_id, academic_session_id),

    CONSTRAINT fk_timetable_config_org
        FOREIGN KEY (organization_id)
        REFERENCES organizations(id),

    CONSTRAINT fk_timetable_config_session
        FOREIGN KEY (academic_session_id)
        REFERENCES academic_sessions(id),

    CONSTRAINT chk_timetable_config_period_duration
        CHECK (period_duration_minutes > 0),

    CONSTRAINT chk_timetable_config_max_periods
        CHECK (max_periods_per_day > 0),

    INDEX idx_timetable_config_org (organization_id),
    INDEX idx_timetable_config_session (academic_session_id)
);

-- =========================================================
-- BREAKS AND LUNCH
-- =========================================================

CREATE TABLE timetable_breaks (
    id BIGINT NOT NULL AUTO_INCREMENT,

    timetable_configuration_id BIGINT NOT NULL,

    break_name VARCHAR(100) NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,

    display_order INT NOT NULL DEFAULT 0,

    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT NULL,

    PRIMARY KEY (id),

    CONSTRAINT fk_timetable_break_configuration
        FOREIGN KEY (timetable_configuration_id)
        REFERENCES timetable_configurations(id)
        ON DELETE CASCADE,

    CONSTRAINT chk_timetable_break_time
        CHECK (end_time > start_time),

    INDEX idx_timetable_break_configuration
        (timetable_configuration_id)
);

-- =========================================================
-- SUBJECT WEEKLY PERIOD REQUIREMENTS
-- =========================================================

CREATE TABLE timetable_subject_requirements (
    id BIGINT NOT NULL AUTO_INCREMENT,

    timetable_configuration_id BIGINT NOT NULL,
    teacher_subject_assignment_id BIGINT NOT NULL,

    periods_per_week INT NOT NULL,

    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT NULL,

    PRIMARY KEY (id),

    CONSTRAINT uk_timetable_subject_requirement
        UNIQUE (
            timetable_configuration_id,
            teacher_subject_assignment_id
        ),

    CONSTRAINT fk_timetable_requirement_configuration
        FOREIGN KEY (timetable_configuration_id)
        REFERENCES timetable_configurations(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_timetable_requirement_assignment
        FOREIGN KEY (teacher_subject_assignment_id)
        REFERENCES teacher_subject_assignments(id),

    CONSTRAINT chk_timetable_requirement_periods
        CHECK (periods_per_week > 0),

    INDEX idx_timetable_requirement_assignment
        (teacher_subject_assignment_id)
);
