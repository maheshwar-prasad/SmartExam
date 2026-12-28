CREATE TABLE library_categories (
 id BIGINT NOT NULL AUTO_INCREMENT, organization_id BIGINT NOT NULL, name VARCHAR(100) NOT NULL, code VARCHAR(30) NOT NULL, description VARCHAR(500),
 created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), updated_at DATETIME(6) NULL, created_by BIGINT NULL, updated_by BIGINT NULL, active BOOLEAN NOT NULL DEFAULT TRUE,
 PRIMARY KEY(id), CONSTRAINT uk_library_category_org_code UNIQUE(organization_id,code), CONSTRAINT fk_library_category_org FOREIGN KEY(organization_id) REFERENCES organizations(id), INDEX idx_library_category_org(organization_id)
);
CREATE TABLE library_authors (
 id BIGINT NOT NULL AUTO_INCREMENT, organization_id BIGINT NOT NULL, name VARCHAR(150) NOT NULL, email VARCHAR(150), phone VARCHAR(30), biography VARCHAR(500),
 created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), updated_at DATETIME(6) NULL, created_by BIGINT NULL, updated_by BIGINT NULL, active BOOLEAN NOT NULL DEFAULT TRUE,
 PRIMARY KEY(id), CONSTRAINT fk_library_author_org FOREIGN KEY(organization_id) REFERENCES organizations(id), INDEX idx_library_author_org(organization_id)
);
CREATE TABLE library_publishers (
 id BIGINT NOT NULL AUTO_INCREMENT, organization_id BIGINT NOT NULL, name VARCHAR(150) NOT NULL, email VARCHAR(150), phone VARCHAR(30), address VARCHAR(300),
 created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), updated_at DATETIME(6) NULL, created_by BIGINT NULL, updated_by BIGINT NULL, active BOOLEAN NOT NULL DEFAULT TRUE,
 PRIMARY KEY(id), CONSTRAINT fk_library_publisher_org FOREIGN KEY(organization_id) REFERENCES organizations(id), INDEX idx_library_publisher_org(organization_id)
);
CREATE TABLE library_books (
 id BIGINT NOT NULL AUTO_INCREMENT, organization_id BIGINT NOT NULL, category_id BIGINT NULL, author_id BIGINT NULL, publisher_id BIGINT NULL,
 title VARCHAR(250) NOT NULL, isbn VARCHAR(30), accession_number VARCHAR(60) NOT NULL, edition VARCHAR(100), publication_year INT, shelf_location VARCHAR(80),
 total_copies INT NOT NULL, available_copies INT NOT NULL, price DECIMAL(12,2), description VARCHAR(1000),
 created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), updated_at DATETIME(6) NULL, created_by BIGINT NULL, updated_by BIGINT NULL, active BOOLEAN NOT NULL DEFAULT TRUE,
 PRIMARY KEY(id), CONSTRAINT uk_library_book_org_isbn UNIQUE(organization_id,isbn), CONSTRAINT uk_library_book_org_accession UNIQUE(organization_id,accession_number),
 CONSTRAINT fk_library_book_org FOREIGN KEY(organization_id) REFERENCES organizations(id), CONSTRAINT fk_library_book_category FOREIGN KEY(category_id) REFERENCES library_categories(id),
 CONSTRAINT fk_library_book_author FOREIGN KEY(author_id) REFERENCES library_authors(id), CONSTRAINT fk_library_book_publisher FOREIGN KEY(publisher_id) REFERENCES library_publishers(id),
 INDEX idx_library_book_org_title(organization_id,title)
);
CREATE TABLE library_loans (
 id BIGINT NOT NULL AUTO_INCREMENT, organization_id BIGINT NOT NULL, book_id BIGINT NOT NULL, member_type VARCHAR(20) NOT NULL, member_id BIGINT NOT NULL, member_name VARCHAR(180) NOT NULL,
 issue_date DATE NOT NULL, due_date DATE NOT NULL, return_date DATE NULL, status VARCHAR(20) NOT NULL,
 created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), updated_at DATETIME(6) NULL, created_by BIGINT NULL, updated_by BIGINT NULL, active BOOLEAN NOT NULL DEFAULT TRUE,
 PRIMARY KEY(id), CONSTRAINT fk_library_loan_org FOREIGN KEY(organization_id) REFERENCES organizations(id), CONSTRAINT fk_library_loan_book FOREIGN KEY(book_id) REFERENCES library_books(id),
 INDEX idx_library_loan_org_status(organization_id,status), INDEX idx_library_loan_member(organization_id,member_type,member_id)
);
CREATE TABLE library_reservations (
 id BIGINT NOT NULL AUTO_INCREMENT, organization_id BIGINT NOT NULL, book_id BIGINT NOT NULL, member_type VARCHAR(20) NOT NULL, member_id BIGINT NOT NULL, member_name VARCHAR(180) NOT NULL,
 reserved_on DATE NOT NULL, expires_on DATE NULL, status VARCHAR(20) NOT NULL,
 created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), updated_at DATETIME(6) NULL, created_by BIGINT NULL, updated_by BIGINT NULL, active BOOLEAN NOT NULL DEFAULT TRUE,
 PRIMARY KEY(id), CONSTRAINT fk_library_reservation_org FOREIGN KEY(organization_id) REFERENCES organizations(id), CONSTRAINT fk_library_reservation_book FOREIGN KEY(book_id) REFERENCES library_books(id),
 INDEX idx_library_reservation_org_status(organization_id,status)
);
CREATE TABLE library_fines (
 id BIGINT NOT NULL AUTO_INCREMENT, organization_id BIGINT NOT NULL, loan_id BIGINT NOT NULL, member_name VARCHAR(180) NOT NULL, days_overdue INT NOT NULL,
 fine_amount DECIMAL(12,2) NOT NULL, paid_amount DECIMAL(12,2) NOT NULL DEFAULT 0, status VARCHAR(20) NOT NULL,
 created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), updated_at DATETIME(6) NULL, created_by BIGINT NULL, updated_by BIGINT NULL, active BOOLEAN NOT NULL DEFAULT TRUE,
 PRIMARY KEY(id), CONSTRAINT fk_library_fine_org FOREIGN KEY(organization_id) REFERENCES organizations(id), CONSTRAINT fk_library_fine_loan FOREIGN KEY(loan_id) REFERENCES library_loans(id),
 INDEX idx_library_fine_org_status(organization_id,status)
);
