CREATE TABLE transport_vehicles (
 id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY, organization_id BIGINT NOT NULL,
 registration_number VARCHAR(30) NOT NULL, vehicle_type VARCHAR(30) NOT NULL, make_model VARCHAR(120),
 capacity INT NOT NULL, status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE', insurance_expiry DATE, fitness_expiry DATE,
 permit_expiry DATE, pollution_expiry DATE, last_service_date DATE, next_service_date DATE, notes VARCHAR(500),
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME NULL, created_by BIGINT NULL, updated_by BIGINT NULL,
 active BIT NOT NULL DEFAULT b'1', CONSTRAINT uk_transport_vehicle_org_number UNIQUE(organization_id,registration_number),
 CONSTRAINT fk_transport_vehicle_org FOREIGN KEY(organization_id) REFERENCES organizations(id)
);
CREATE TABLE transport_drivers (
 id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY, organization_id BIGINT NOT NULL, driver_code VARCHAR(30) NOT NULL,
 full_name VARCHAR(150) NOT NULL, mobile VARCHAR(20), email VARCHAR(150), license_number VARCHAR(60) NOT NULL,
 license_type VARCHAR(40), license_expiry DATE, joining_date DATE, emergency_contact VARCHAR(20),
 police_verification_expiry DATE, status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME NULL, created_by BIGINT NULL, updated_by BIGINT NULL,
 active BIT NOT NULL DEFAULT b'1', CONSTRAINT uk_transport_driver_org_code UNIQUE(organization_id,driver_code),
 CONSTRAINT fk_transport_driver_org FOREIGN KEY(organization_id) REFERENCES organizations(id)
);
CREATE TABLE transport_routes (
 id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY, organization_id BIGINT NOT NULL, route_code VARCHAR(30) NOT NULL,
 name VARCHAR(120) NOT NULL, start_point VARCHAR(200), end_point VARCHAR(200), estimated_minutes INT, distance_km DECIMAL(8,2),
 morning_departure TIME, afternoon_departure TIME, status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE', notes VARCHAR(500),
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME NULL, created_by BIGINT NULL, updated_by BIGINT NULL,
 active BIT NOT NULL DEFAULT b'1', CONSTRAINT uk_transport_route_org_code UNIQUE(organization_id,route_code),
 CONSTRAINT fk_transport_route_org FOREIGN KEY(organization_id) REFERENCES organizations(id)
);
CREATE TABLE transport_stops (
 id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY, organization_id BIGINT NOT NULL, route_id BIGINT NOT NULL,
 name VARCHAR(120) NOT NULL, address VARCHAR(300), latitude DECIMAL(10,7), longitude DECIMAL(10,7),
 pickup_time TIME, drop_time TIME, sequence_no INT NOT NULL, monthly_fee DECIMAL(10,2),
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME NULL, created_by BIGINT NULL, updated_by BIGINT NULL,
 active BIT NOT NULL DEFAULT b'1', CONSTRAINT fk_transport_stop_org FOREIGN KEY(organization_id) REFERENCES organizations(id),
 CONSTRAINT fk_transport_stop_route FOREIGN KEY(route_id) REFERENCES transport_routes(id), INDEX idx_transport_stop_route(route_id,sequence_no)
);
CREATE TABLE student_transport_assignments (
 id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY, organization_id BIGINT NOT NULL, student_id BIGINT NOT NULL,
 academic_year VARCHAR(20) NOT NULL, route_id BIGINT NOT NULL, stop_id BIGINT NOT NULL, vehicle_id BIGINT NULL,
 pickup_required BIT NOT NULL DEFAULT b'1', drop_required BIT NOT NULL DEFAULT b'1', monthly_fee DECIMAL(10,2) NOT NULL,
 start_date DATE NOT NULL, end_date DATE NULL, status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE', remarks VARCHAR(500),
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME NULL, created_by BIGINT NULL, updated_by BIGINT NULL,
 active BIT NOT NULL DEFAULT b'1', CONSTRAINT fk_transport_assignment_org FOREIGN KEY(organization_id) REFERENCES organizations(id),
 CONSTRAINT fk_transport_assignment_route FOREIGN KEY(route_id) REFERENCES transport_routes(id),
 CONSTRAINT fk_transport_assignment_stop FOREIGN KEY(stop_id) REFERENCES transport_stops(id),
 CONSTRAINT fk_transport_assignment_vehicle FOREIGN KEY(vehicle_id) REFERENCES transport_vehicles(id),
 INDEX idx_transport_assignment_student(organization_id,student_id,status), INDEX idx_transport_assignment_route(route_id)
);
CREATE TABLE transport_fees (
 id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY, organization_id BIGINT NOT NULL, assignment_id BIGINT NOT NULL, student_id BIGINT NOT NULL,
 fee_month VARCHAR(7) NOT NULL, amount_due DECIMAL(10,2) NOT NULL, amount_paid DECIMAL(10,2) NOT NULL DEFAULT 0,
 due_date DATE, paid_on DATE, payment_mode VARCHAR(30), transaction_reference VARCHAR(100), status VARCHAR(20) NOT NULL DEFAULT 'UNPAID',
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME NULL, created_by BIGINT NULL, updated_by BIGINT NULL,
 active BIT NOT NULL DEFAULT b'1', CONSTRAINT fk_transport_fee_org FOREIGN KEY(organization_id) REFERENCES organizations(id),
 CONSTRAINT fk_transport_fee_assignment FOREIGN KEY(assignment_id) REFERENCES student_transport_assignments(id),
 CONSTRAINT uk_transport_fee_month UNIQUE(organization_id,assignment_id,fee_month), INDEX idx_transport_fee_due(organization_id,status,due_date)
);
