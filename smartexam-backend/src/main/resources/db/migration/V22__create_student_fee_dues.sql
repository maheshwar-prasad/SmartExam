CREATE TABLE student_fee_dues (
    id BIGINT NOT NULL AUTO_INCREMENT,
    organization_id BIGINT NOT NULL,
    student_fee_assignment_id BIGINT NOT NULL,
    billing_period VARCHAR(7) NOT NULL,
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    due_date DATE NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    paid_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    status VARCHAR(24) NOT NULL DEFAULT 'PENDING',
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_fee_due_assignment_period
        UNIQUE (student_fee_assignment_id, billing_period),
    CONSTRAINT fk_fee_due_org
        FOREIGN KEY (organization_id) REFERENCES organizations(id),
    CONSTRAINT fk_fee_due_assignment
        FOREIGN KEY (student_fee_assignment_id) REFERENCES student_fee_assignments(id),
    INDEX idx_fee_due_org (organization_id),
    INDEX idx_fee_due_period (billing_period),
    INDEX idx_fee_due_status (status)
);
