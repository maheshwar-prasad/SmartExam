CREATE TABLE student_fee_assignments (
    id BIGINT NOT NULL AUTO_INCREMENT,
    organization_id BIGINT NOT NULL,
    enrollment_id BIGINT NOT NULL,
    fee_structure_id BIGINT NOT NULL,
    assigned_amount DECIMAL(12,2) NOT NULL,
    assigned_on DATE NOT NULL,
    active BIT(1) NOT NULL DEFAULT b'1',
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_student_fee_assignment_enrollment_structure
        UNIQUE (enrollment_id, fee_structure_id),
    CONSTRAINT fk_student_fee_assignment_org
        FOREIGN KEY (organization_id) REFERENCES organizations(id),
    CONSTRAINT fk_student_fee_assignment_enrollment
        FOREIGN KEY (enrollment_id) REFERENCES student_enrollments(id),
    CONSTRAINT fk_student_fee_assignment_structure
        FOREIGN KEY (fee_structure_id) REFERENCES fee_structures(id),
    INDEX idx_student_fee_assignment_org (organization_id),
    INDEX idx_student_fee_assignment_enrollment (enrollment_id),
    INDEX idx_student_fee_assignment_structure (fee_structure_id)
);
