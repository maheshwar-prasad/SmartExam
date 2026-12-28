CREATE TABLE fee_categories (
    id BIGINT NOT NULL AUTO_INCREMENT,
    organization_id BIGINT NOT NULL,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(30) NOT NULL,
    category_type VARCHAR(40) NOT NULL,
    frequency VARCHAR(30) NOT NULL,
    mandatory BOOLEAN NOT NULL DEFAULT TRUE,
    refundable BOOLEAN NOT NULL DEFAULT FALSE,
    tax_applicable BOOLEAN NOT NULL DEFAULT FALSE,
    description VARCHAR(500),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    created_by BIGINT NULL,
    updated_by BIGINT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_fee_category_code_org UNIQUE (organization_id, code),
    CONSTRAINT fk_fee_category_organization
        FOREIGN KEY (organization_id) REFERENCES organizations(id),
    INDEX idx_fee_category_org (organization_id),
    INDEX idx_fee_category_type (category_type)
) ENGINE=InnoDB;
