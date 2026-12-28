CREATE TABLE fee_payments (
    id BIGINT NOT NULL AUTO_INCREMENT,
    organization_id BIGINT NOT NULL,
    receipt_number VARCHAR(40) NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    payment_method VARCHAR(24) NOT NULL,
    transaction_reference VARCHAR(100) NULL,
    remarks VARCHAR(500) NULL,
    paid_at DATETIME(6) NOT NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_fee_payment_receipt UNIQUE (receipt_number),
    CONSTRAINT fk_fee_payment_org FOREIGN KEY (organization_id) REFERENCES organizations(id),
    INDEX idx_fee_payment_org_paid_at (organization_id, paid_at)
);

CREATE TABLE fee_payment_allocations (
    id BIGINT NOT NULL AUTO_INCREMENT,
    payment_id BIGINT NOT NULL,
    student_fee_due_id BIGINT NOT NULL,
    allocated_amount DECIMAL(12,2) NOT NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_fee_payment_due UNIQUE (payment_id, student_fee_due_id),
    CONSTRAINT fk_fee_allocation_payment FOREIGN KEY (payment_id) REFERENCES fee_payments(id),
    CONSTRAINT fk_fee_allocation_due FOREIGN KEY (student_fee_due_id) REFERENCES student_fee_dues(id),
    INDEX idx_fee_allocation_due (student_fee_due_id)
);
