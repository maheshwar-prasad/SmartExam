CREATE TABLE fee_online_payment_orders (
 id BIGINT NOT NULL AUTO_INCREMENT, organization_id BIGINT NOT NULL,
 razorpay_order_id VARCHAR(80) NOT NULL, due_ids_csv VARCHAR(4000) NOT NULL,
 amount DECIMAL(12,2) NOT NULL, currency VARCHAR(3) NOT NULL DEFAULT 'INR',
 status VARCHAR(20) NOT NULL, razorpay_payment_id VARCHAR(80) NULL,
 fee_payment_id BIGINT NULL, failure_reason VARCHAR(500) NULL, verified_at DATETIME(6) NULL,
 created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), updated_at DATETIME(6) NULL,
 created_by BIGINT NULL, updated_by BIGINT NULL, active BOOLEAN NOT NULL DEFAULT TRUE,
 PRIMARY KEY(id), CONSTRAINT uk_fee_online_razorpay_order UNIQUE(razorpay_order_id),
 CONSTRAINT fk_fee_online_org FOREIGN KEY(organization_id) REFERENCES organizations(id),
 INDEX idx_fee_online_org_created(organization_id,created_at), INDEX idx_fee_online_status(status), INDEX idx_fee_online_fee_payment(fee_payment_id)
);
