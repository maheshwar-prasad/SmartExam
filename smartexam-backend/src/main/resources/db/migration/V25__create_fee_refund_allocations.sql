-- Replace V__ with the next unused version in your Flyway migration sequence.
-- This table records how each processed refund reverses the original payment allocations.
CREATE TABLE fee_refund_allocations (
    id BIGINT NOT NULL AUTO_INCREMENT,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NULL,
    refund_id BIGINT NOT NULL,
    student_fee_due_id BIGINT NOT NULL,
    allocated_amount DECIMAL(12,2) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_refund_due UNIQUE (refund_id, student_fee_due_id),
    CONSTRAINT fk_refund_allocation_refund
        FOREIGN KEY (refund_id) REFERENCES fee_refunds (id),
    CONSTRAINT fk_refund_allocation_due
        FOREIGN KEY (student_fee_due_id) REFERENCES student_fee_dues (id)
);

CREATE INDEX idx_refund_allocation_refund ON fee_refund_allocations (refund_id);
CREATE INDEX idx_refund_allocation_due ON fee_refund_allocations (student_fee_due_id);
