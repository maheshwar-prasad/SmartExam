-- Rename V_NEXT to the next unused Flyway version before applying.
-- This table supports a single concession credit funded by multiple payments.
CREATE TABLE fee_concession_credit_payment_allocations (
    id BIGINT NOT NULL AUTO_INCREMENT,
    concession_credit_id BIGINT NOT NULL,
    fee_payment_allocation_id BIGINT NOT NULL,
    credited_amount DECIMAL(12,2) NOT NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_concession_credit_payment_allocation
        UNIQUE (concession_credit_id, fee_payment_allocation_id),
    KEY idx_concession_credit_payment_allocation_credit (concession_credit_id),
    CONSTRAINT fk_credit_payment_alloc_credit
        FOREIGN KEY (concession_credit_id) REFERENCES fee_concession_credits(id),
    CONSTRAINT fk_credit_payment_alloc_source
        FOREIGN KEY (fee_payment_allocation_id) REFERENCES fee_payment_allocations(id)
);
