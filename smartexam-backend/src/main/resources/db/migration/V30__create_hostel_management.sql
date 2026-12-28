CREATE TABLE hostels (
 id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY, organization_id BIGINT NOT NULL,
 name VARCHAR(120) NOT NULL, hostel_code VARCHAR(30) NOT NULL, hostel_type VARCHAR(20), gender VARCHAR(20),
 address VARCHAR(300), contact_number VARCHAR(30), warden_name VARCHAR(120), warden_contact VARCHAR(30),
 status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE', notes VARCHAR(500),
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME NULL, created_by BIGINT NULL, updated_by BIGINT NULL,
 active BIT NOT NULL DEFAULT b'1', CONSTRAINT fk_hostel_org FOREIGN KEY(organization_id) REFERENCES organizations(id),
 CONSTRAINT uk_hostel_org_code UNIQUE(organization_id,hostel_code)
);
CREATE TABLE hostel_buildings (
 id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY, organization_id BIGINT NOT NULL, hostel_id BIGINT NOT NULL,
 building_name VARCHAR(120) NOT NULL, building_code VARCHAR(30), floor_count INT, description VARCHAR(500),
 status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE', created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at DATETIME NULL, created_by BIGINT NULL, updated_by BIGINT NULL, active BIT NOT NULL DEFAULT b'1',
 CONSTRAINT fk_hostel_building_org FOREIGN KEY(organization_id) REFERENCES organizations(id),
 CONSTRAINT fk_hostel_building_hostel FOREIGN KEY(hostel_id) REFERENCES hostels(id), INDEX idx_hostel_building(hostel_id)
);
CREATE TABLE hostel_rooms (
 id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY, organization_id BIGINT NOT NULL, hostel_id BIGINT NOT NULL,
 building_id BIGINT NOT NULL, room_number VARCHAR(30) NOT NULL, floor_number INT, room_type VARCHAR(30),
 capacity INT NOT NULL, monthly_fee DECIMAL(10,2) NOT NULL DEFAULT 0, status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
 amenities VARCHAR(500), created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME NULL,
 created_by BIGINT NULL, updated_by BIGINT NULL, active BIT NOT NULL DEFAULT b'1',
 CONSTRAINT fk_hostel_room_org FOREIGN KEY(organization_id) REFERENCES organizations(id),
 CONSTRAINT fk_hostel_room_hostel FOREIGN KEY(hostel_id) REFERENCES hostels(id),
 CONSTRAINT fk_hostel_room_building FOREIGN KEY(building_id) REFERENCES hostel_buildings(id),
 CONSTRAINT uk_hostel_room_number UNIQUE(building_id,room_number)
);
CREATE TABLE hostel_beds (
 id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY, organization_id BIGINT NOT NULL, hostel_id BIGINT NOT NULL,
 building_id BIGINT NOT NULL, room_id BIGINT NOT NULL, bed_number VARCHAR(30) NOT NULL,
 status VARCHAR(20) NOT NULL DEFAULT 'AVAILABLE', created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at DATETIME NULL, created_by BIGINT NULL, updated_by BIGINT NULL, active BIT NOT NULL DEFAULT b'1',
 CONSTRAINT fk_hostel_bed_org FOREIGN KEY(organization_id) REFERENCES organizations(id),
 CONSTRAINT fk_hostel_bed_hostel FOREIGN KEY(hostel_id) REFERENCES hostels(id),
 CONSTRAINT fk_hostel_bed_building FOREIGN KEY(building_id) REFERENCES hostel_buildings(id),
 CONSTRAINT fk_hostel_bed_room FOREIGN KEY(room_id) REFERENCES hostel_rooms(id),
 CONSTRAINT uk_hostel_bed_room_code UNIQUE(room_id,bed_number), INDEX idx_hostel_bed_availability(organization_id,status)
);
CREATE TABLE hostel_allocations (
 id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY, organization_id BIGINT NOT NULL, student_id BIGINT NOT NULL,
 hostel_id BIGINT NOT NULL, building_id BIGINT NOT NULL, room_id BIGINT NOT NULL, bed_id BIGINT NOT NULL,
 academic_year VARCHAR(20) NOT NULL, check_in_date DATE NOT NULL, expected_check_out DATE NULL, actual_check_out DATE NULL,
 monthly_fee DECIMAL(10,2) NOT NULL DEFAULT 0, status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE', remarks VARCHAR(500),
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME NULL, created_by BIGINT NULL, updated_by BIGINT NULL,
 active BIT NOT NULL DEFAULT b'1', CONSTRAINT fk_hostel_allocation_org FOREIGN KEY(organization_id) REFERENCES organizations(id),
 CONSTRAINT fk_hostel_allocation_hostel FOREIGN KEY(hostel_id) REFERENCES hostels(id),
 CONSTRAINT fk_hostel_allocation_building FOREIGN KEY(building_id) REFERENCES hostel_buildings(id),
 CONSTRAINT fk_hostel_allocation_room FOREIGN KEY(room_id) REFERENCES hostel_rooms(id),
 CONSTRAINT fk_hostel_allocation_bed FOREIGN KEY(bed_id) REFERENCES hostel_beds(id),
 INDEX idx_hostel_allocation_student(organization_id,student_id,status), INDEX idx_hostel_allocation_bed(bed_id,status)
);
CREATE TABLE hostel_attendance (
 id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY, organization_id BIGINT NOT NULL, allocation_id BIGINT NOT NULL,
 student_id BIGINT NOT NULL, attendance_date DATE NOT NULL, status VARCHAR(20) NOT NULL,
 marked_at DATETIME NULL, marked_by BIGINT NULL, remarks VARCHAR(500),
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME NULL, created_by BIGINT NULL, updated_by BIGINT NULL,
 active BIT NOT NULL DEFAULT b'1', CONSTRAINT fk_hostel_attendance_org FOREIGN KEY(organization_id) REFERENCES organizations(id),
 CONSTRAINT fk_hostel_attendance_allocation FOREIGN KEY(allocation_id) REFERENCES hostel_allocations(id),
 CONSTRAINT uk_hostel_attendance_student_date UNIQUE(organization_id,student_id,attendance_date),
 INDEX idx_hostel_attendance_date(organization_id,attendance_date,status)
);
CREATE TABLE hostel_fees (
 id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY, organization_id BIGINT NOT NULL, allocation_id BIGINT NOT NULL,
 student_id BIGINT NOT NULL, fee_month VARCHAR(7) NOT NULL, amount_due DECIMAL(10,2) NOT NULL,
 amount_paid DECIMAL(10,2) NOT NULL DEFAULT 0, due_date DATE NULL, paid_on DATE NULL,
 payment_mode VARCHAR(30), transaction_reference VARCHAR(100), status VARCHAR(20) NOT NULL DEFAULT 'UNPAID',
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME NULL, created_by BIGINT NULL, updated_by BIGINT NULL,
 active BIT NOT NULL DEFAULT b'1', CONSTRAINT fk_hostel_fee_org FOREIGN KEY(organization_id) REFERENCES organizations(id),
 CONSTRAINT fk_hostel_fee_allocation FOREIGN KEY(allocation_id) REFERENCES hostel_allocations(id),
 CONSTRAINT uk_hostel_fee_month UNIQUE(organization_id,allocation_id,fee_month),
 INDEX idx_hostel_fee_due(organization_id,status,due_date)
);
