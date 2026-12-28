CREATE TABLE hostel_fee_payments (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    organization_id BIGINT NOT NULL,
    hostel_fee_id BIGINT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    payment_mode VARCHAR(30) NOT NULL,
    transaction_reference VARCHAR(100) NULL,
    paid_on DATE NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NULL,
    created_by BIGINT NULL,
    updated_by BIGINT NULL,
    active BIT NOT NULL DEFAULT b'1',
    CONSTRAINT fk_hostel_fee_payment_org
        FOREIGN KEY (organization_id) REFERENCES organizations(id),
    CONSTRAINT fk_hostel_fee_payment_fee
        FOREIGN KEY (hostel_fee_id) REFERENCES hostel_fees(id),
    INDEX idx_hostel_fee_payment_fee (organization_id, hostel_fee_id, paid_on)
);
