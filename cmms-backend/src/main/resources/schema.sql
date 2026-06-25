CREATE TABLE IF NOT EXISTS organizations (
    id IDENTITY PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50) UNIQUE NOT NULL,
    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS users (
    id IDENTITY PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    organization_id BIGINT REFERENCES organizations(id),
    status VARCHAR(50) DEFAULT 'ACTIVE',
    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS assets (
    id IDENTITY PRIMARY KEY,
    asset_number VARCHAR(100) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    serial_number VARCHAR(100),
    manufacturer VARCHAR(100),
    model VARCHAR(100),
    purchase_date DATE,
    warranty_expiration DATE,
    location VARCHAR(255) NOT NULL,
    department VARCHAR(100),
    asset_value DECIMAL(12,2),
    status VARCHAR(50) DEFAULT 'OPERATIONAL',
    parent_id BIGINT REFERENCES assets(id),
    organization_id BIGINT REFERENCES organizations(id) NOT NULL,
    image_url VARCHAR(500),
    document_url VARCHAR(500),
    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS work_orders (
    id IDENTITY PRIMARY KEY,
    work_order_number VARCHAR(50) UNIQUE NOT NULL,
    asset_id BIGINT REFERENCES assets(id) NOT NULL,
    priority VARCHAR(50) NOT NULL,
    description VARCHAR(4000) NOT NULL,
    status VARCHAR(50) DEFAULT 'NEW',
    technician_id BIGINT REFERENCES users(id),
    requester_id BIGINT REFERENCES users(id),
    due_date TIMESTAMP,
    estimated_hours DECIMAL(6,2),
    actual_hours DECIMAL(6,2),
    total_cost DECIMAL(12,2) DEFAULT 0.00,
    organization_id BIGINT REFERENCES organizations(id) NOT NULL,
    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS work_order_comments (
    id IDENTITY PRIMARY KEY,
    work_order_id BIGINT REFERENCES work_orders(id) ON DELETE CASCADE,
    user_id BIGINT REFERENCES users(id),
    comment VARCHAR(2000) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS work_order_activity_logs (
    id IDENTITY PRIMARY KEY,
    work_order_id BIGINT REFERENCES work_orders(id) ON DELETE CASCADE,
    user_id BIGINT REFERENCES users(id),
    action_description VARCHAR(1000) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS preventive_maintenance_schedules (
    id IDENTITY PRIMARY KEY,
    asset_id BIGINT REFERENCES assets(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description VARCHAR(2000),
    recurrence_type VARCHAR(50) NOT NULL,
    recurrence_interval INT DEFAULT 1,
    last_run_date TIMESTAMP,
    next_due_date TIMESTAMP,
    checklist VARCHAR(4000) NOT NULL,
    priority VARCHAR(50) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    organization_id BIGINT REFERENCES organizations(id) NOT NULL,
    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS corrective_maintenance_details (
    id IDENTITY PRIMARY KEY,
    work_order_id BIGINT REFERENCES work_orders(id) ON DELETE CASCADE,
    breakdown_date TIMESTAMP NOT NULL,
    downtime_hours DECIMAL(6,2) DEFAULT 0.00,
    root_cause VARCHAR(2000),
    failure_classification VARCHAR(100),
    repair_tracking_details VARCHAR(2000)
);

CREATE TABLE IF NOT EXISTS spare_parts (
    id IDENTITY PRIMARY KEY,
    part_number VARCHAR(100) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100),
    supplier VARCHAR(255),
    quantity_in_stock INT DEFAULT 0,
    minimum_stock INT DEFAULT 0,
    unit_cost DECIMAL(12,2) DEFAULT 0.00,
    location VARCHAR(255),
    organization_id BIGINT REFERENCES organizations(id) NOT NULL,
    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS work_order_parts (
    id IDENTITY PRIMARY KEY,
    work_order_id BIGINT REFERENCES work_orders(id) ON DELETE CASCADE,
    part_id BIGINT REFERENCES spare_parts(id) ON DELETE CASCADE,
    quantity_used INT NOT NULL,
    unit_cost DECIMAL(12,2) NOT NULL,
    consumed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS technician_details (
    id IDENTITY PRIMARY KEY,
    user_id BIGINT UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    employee_number VARCHAR(100) UNIQUE NOT NULL,
    skills VARCHAR(1000),
    certifications VARCHAR(1000),
    availability_status VARCHAR(50) DEFAULT 'AVAILABLE'
);

CREATE TABLE IF NOT EXISTS maintenance_requests (
    id IDENTITY PRIMARY KEY,
    request_number VARCHAR(50) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    description VARCHAR(2000) NOT NULL,
    asset_id BIGINT REFERENCES assets(id),
    requester_id BIGINT REFERENCES users(id) NOT NULL,
    priority VARCHAR(50) NOT NULL,
    status VARCHAR(50) DEFAULT 'PENDING',
    photo_url VARCHAR(500),
    organization_id BIGINT REFERENCES organizations(id) NOT NULL,
    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id IDENTITY PRIMARY KEY,
    user_id BIGINT REFERENCES users(id),
    action VARCHAR(255) NOT NULL,
    entity_name VARCHAR(100) NOT NULL,
    entity_id BIGINT,
    details VARCHAR(2000),
    ip_address VARCHAR(45),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_org ON users(organization_id);
CREATE INDEX IF NOT EXISTS idx_assets_org ON assets(organization_id);
CREATE INDEX IF NOT EXISTS idx_work_orders_asset ON work_orders(asset_id);
CREATE INDEX IF NOT EXISTS idx_work_orders_tech ON work_orders(technician_id);
CREATE INDEX IF NOT EXISTS idx_work_orders_org ON work_orders(organization_id);
CREATE INDEX IF NOT EXISTS idx_pm_schedules_asset ON preventive_maintenance_schedules(asset_id);
CREATE INDEX IF NOT EXISTS idx_spare_parts_org ON spare_parts(organization_id);
CREATE INDEX IF NOT EXISTS idx_m_requests_org ON maintenance_requests(organization_id);
