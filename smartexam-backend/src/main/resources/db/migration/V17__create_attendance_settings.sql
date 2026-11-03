
CREATE TABLE attendance_settings (
    id BIGINT NOT NULL AUTO_INCREMENT,

    organization_id BIGINT NOT NULL,

    student_attendance_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    staff_attendance_enabled BOOLEAN NOT NULL DEFAULT TRUE,

    allow_future_attendance BOOLEAN NOT NULL DEFAULT FALSE,
    allow_attendance_editing BOOLEAN NOT NULL DEFAULT TRUE,

    working_days JSON NOT NULL,
    weekly_holidays JSON NOT NULL,

    late_after TIME NOT NULL DEFAULT '09:15:00',
    half_day_after TIME NOT NULL DEFAULT '12:00:00',

    notify_on_absence BOOLEAN NOT NULL DEFAULT TRUE,
    notify_on_late BOOLEAN NOT NULL DEFAULT TRUE,

    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    created_by BIGINT,
    updated_by BIGINT,

    active BOOLEAN NOT NULL DEFAULT TRUE,

    PRIMARY KEY (id),

    CONSTRAINT uk_attendance_settings_organization
        UNIQUE (organization_id),

    CONSTRAINT fk_attendance_settings_organization
        FOREIGN KEY (organization_id)
        REFERENCES organizations(id)
);
