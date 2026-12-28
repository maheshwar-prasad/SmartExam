-- IMPORTANT:
-- Rename this file to the next unused Flyway version in your application.
-- Verify BaseEntity column names/types and database naming conventions first.

CREATE TABLE fee_concession_credits (
    id BIGINT NOT NULL AUTO_INCREMENT,
    organization_id BIGINT NOT NULL,
    concession_id BIGINT NOT NULL,
    student_fee_due_id BIGINT NOT NULL,
    payment_id BIGINT NULL,
    credit_amount DECIMAL(12,2) NOT NULL,
    refunded_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    applied_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    status VARCHAR(32) NOT NULL DEFAULT 'AVAILABLE',
    notes VARCHAR(500) NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_concession_credit_concession_due
        UNIQUE (concession_id, student_fee_due_id),
    CONSTRAINT fk_concession_credit_org
        FOREIGN KEY (organization_id) REFERENCES organizations(id),
    CONSTRAINT fk_concession_credit_concession
        FOREIGN KEY (concession_id) REFERENCES fee_concessions(id),
    CONSTRAINT fk_concession_credit_due
        FOREIGN KEY (student_fee_due_id) REFERENCES student_fee_dues(id),
    CONSTRAINT fk_concession_credit_payment
        FOREIGN KEY (payment_id) REFERENCES fee_payments(id),
    INDEX idx_concession_credit_org (organization_id),
    INDEX idx_concession_credit_payment (payment_id),
    INDEX idx_concession_credit_due (student_fee_due_id),
    INDEX idx_concession_credit_status (status)
);
