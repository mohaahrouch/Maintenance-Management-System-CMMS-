-- Seed Organizations
INSERT INTO organizations (id, name, code, is_deleted) VALUES
(1, 'Apex Manufacturing Ltd', 'APEX', FALSE),
(2, 'Global Logistics Corp',  'GLOB', FALSE);

-- BCrypt hash of 'password'
INSERT INTO users (id, username, email, password_hash, role, full_name, phone, organization_id, status, is_deleted) VALUES
(1, 'superadmin', 'admin@cmms.com',    '$2a$10$JcCBD3fmDnP/x0UWDA0jzeM62ArDNJXgq4Q1V8Ev9EefNW4qbNRlO', 'SUPER_ADMIN',         'Super Administrator',         '+1-555-0100', NULL, 'ACTIVE', FALSE),
(2, 'manager',    'manager@apex.com',  '$2a$10$JcCBD3fmDnP/x0UWDA0jzeM62ArDNJXgq4Q1V8Ev9EefNW4qbNRlO', 'MAINTENANCE_MANAGER', 'John Doe',                    '+1-555-0101', 1,    'ACTIVE', FALSE),
(3, 'tech1',      'tech1@apex.com',    '$2a$10$JcCBD3fmDnP/x0UWDA0jzeM62ArDNJXgq4Q1V8Ev9EefNW4qbNRlO', 'TECHNICIAN',          'Alex Smith',                  '+1-555-0102', 1,    'ACTIVE', FALSE),
(4, 'tech2',      'tech2@apex.com',    '$2a$10$JcCBD3fmDnP/x0UWDA0jzeM62ArDNJXgq4Q1V8Ev9EefNW4qbNRlO', 'TECHNICIAN',          'Bill Johnson',                '+1-555-0103', 1,    'ACTIVE', FALSE),
(5, 'requester',  'op@apex.com',       '$2a$10$JcCBD3fmDnP/x0UWDA0jzeM62ArDNJXgq4Q1V8Ev9EefNW4qbNRlO', 'REQUESTER',           'Sarah Jenkins',               '+1-555-0104', 1,    'ACTIVE', FALSE);

INSERT INTO technician_details (id, user_id, employee_number, skills, certifications, availability_status) VALUES
(1, 3, 'EMP-1003', 'HVAC,Mechanical Repairs,CNC Calibration', 'EPA Section 608,OSHA 30-Hour', 'AVAILABLE'),
(2, 4, 'EMP-1004', 'Electrical Wiring,Plumbing,Hydraulics',   'NFPA 70E,OSHA 10-Hour',        'AVAILABLE');

INSERT INTO assets (id, asset_number, name, category, serial_number, manufacturer, model, purchase_date, warranty_expiration, location, department, asset_value, status, parent_id, organization_id, is_deleted) VALUES
(1, 'AST-CNC-001', 'CNC Milling Machine',  'Production Equipment', 'SN-CNC88910', 'Haas Automation',  'VF-2',      '2023-01-15', '2025-01-15', 'Building A, Section 3', 'Production', 75000.00, 'OPERATIONAL', NULL, 1, FALSE),
(2, 'AST-FL-002',  'Toyota Forklift 5-Ton','Material Handling',    'SN-FLT88102', 'Toyota Forklifts', '8FGU25',    '2022-06-20', '2024-06-20', 'Warehouse North',       'Logistics',  35000.00, 'OPERATIONAL', NULL, 1, FALSE),
(3, 'AST-HYD-001', 'Hydraulic Power Unit', 'Hydraulics',           'SN-HPU1129',  'Rexroth',          'CytroPac',  '2023-02-10', '2025-02-10', 'Building A (Subsystem)','Production', 12500.00, 'OPERATIONAL', 1,    1, FALSE);

INSERT INTO spare_parts (id, part_number, name, category, supplier, quantity_in_stock, minimum_stock, unit_cost, location, organization_id, is_deleted) VALUES
(1, 'PRT-HYD-OIL', 'Hydraulic Oil ISO VG 46 (20L)', 'Fluids',     'Shell Distributors', 45, 15, 65.50, 'Aisle 4, Shelf B',    1, FALSE),
(2, 'PRT-FLT-AIR', 'Air Filter Assembly',           'Filters',    'Donaldson Filters',   3, 10, 24.99, 'Aisle 1, Shelf D',    1, FALSE),
(3, 'PRT-ELE-FUS', '10A Control Fuse',              'Electrical', 'DigiKey',           120, 20,  1.25, 'Cabinet 2, Drawer A', 1, FALSE);

INSERT INTO preventive_maintenance_schedules (id, asset_id, name, description, recurrence_type, recurrence_interval, last_run_date, next_due_date, checklist, priority, is_active, organization_id, is_deleted) VALUES
(1, 1, 'CNC Monthly Calibration', 'Perform mechanical calibration and renew spindle oil.', 'MONTHLY', 1, '2026-06-01 08:00:00', '2026-07-01 08:00:00',
 '["Clean enclosure","Check spindle oil","Measure backlash","Verify E-stop","Calibrate axes"]', 'HIGH', TRUE, 1, FALSE),
(2, 2, 'Forklift Weekly Safety Inspection', 'Check brakes, forks, battery, horn, and backup lights.', 'WEEKLY', 1, '2026-06-20 09:00:00', '2026-06-27 09:00:00',
 '["Inspect forks for cracks","Check engine oil","Test brake response","Verify hydraulics","Check horn"]', 'MEDIUM', TRUE, 1, FALSE);

INSERT INTO maintenance_requests (id, request_number, title, description, asset_id, requester_id, priority, status, organization_id, is_deleted, created_at) VALUES
(1, 'REQ-0001', 'Forklift Hydraulic Line Leak', 'Small oil leak noticed near the lift cylinder.',    2, 5, 'HIGH',   'APPROVED', 1, FALSE, '2026-06-22 14:30:00'),
(2, 'REQ-0002', 'CNC Spindle Noise',            'High-pitched squealing during high speed cycles.', 1, 5, 'MEDIUM', 'PENDING',  1, FALSE, '2026-06-24 09:15:00');

INSERT INTO work_orders (id, work_order_number, asset_id, priority, description, status, technician_id, requester_id, due_date, estimated_hours, actual_hours, total_cost, organization_id, is_deleted, created_at) VALUES
(1, 'WO-0001', 2, 'HIGH',     'Repair forklift hydraulic cylinder leak.',                             'IN_PROGRESS', 3, 5, '2026-06-26 17:00:00', 3.0, 1.5,    65.50, 1, FALSE, '2026-06-22 15:00:00'),
(2, 'WO-0002', 1, 'HIGH',     'CNC Monthly Calibration — Auto-generated from PM schedule.',          'NEW',         NULL, NULL, '2026-07-01 08:00:00', 4.0, 0.0,   0.00, 1, FALSE, '2026-06-24 00:00:00'),
(3, 'WO-0003', 3, 'CRITICAL', 'Hydraulic pump replacement due to thermal lockup (emergency repair).','COMPLETED',   3, 2, '2026-06-23 12:00:00', 6.0, 7.5,  850.00, 1, FALSE, '2026-06-22 08:00:00');

INSERT INTO work_order_parts (id, work_order_id, part_id, quantity_used, unit_cost, consumed_at) VALUES
(1, 1, 1, 1, 65.50, '2026-06-23 10:00:00');

INSERT INTO corrective_maintenance_details (id, work_order_id, breakdown_date, downtime_hours, root_cause, failure_classification, repair_tracking_details) VALUES
(1, 3, '2026-06-22 07:30:00', 8.5, 'Clogged filter caused cooling blockage leading to motor thermal lockup.', 'Mechanical Failure', 'Removed seized unit, flushed lines, installed replacement pump, tested flow rates.');

INSERT INTO work_order_comments (id, work_order_id, user_id, comment, created_at) VALUES
(1, 1, 3, 'Initial diagnostic complete. Main piston seal is worn — using temporary seal tape while ordering replacement.', '2026-06-23 11:30:00'),
(2, 1, 2, 'Replacement gasket available in Main Warehouse shelf C. Update inventory after use.', '2026-06-23 13:00:00');

INSERT INTO work_order_activity_logs (id, work_order_id, user_id, action_description, created_at) VALUES
(1, 1, 2, 'Work Order WO-0001 created and assigned to Alex Smith.',     '2026-06-22 15:00:00'),
(2, 1, 3, 'Status updated to IN_PROGRESS.',                             '2026-06-23 09:15:00'),
(3, 1, 3, 'Consumed 1× Hydraulic Oil ISO VG 46 from inventory.',       '2026-06-23 10:00:00'),
(4, 3, 2, 'Emergency WO-0003 created — critical pump failure.',         '2026-06-22 08:00:00'),
(5, 3, 3, 'Replacement pump installed. Testing underway.',              '2026-06-23 09:00:00'),
(6, 3, 3, 'Status updated to COMPLETED. Total downtime: 8.5 hours.',   '2026-06-23 11:00:00');

INSERT INTO audit_logs (id, user_id, action, entity_name, entity_id, details, ip_address, created_at) VALUES
(1, 2, 'USER_LOGIN',   'User',  2, 'Maintenance Manager logged in.', '127.0.0.1', '2026-06-24 08:30:00'),
(2, 2, 'ASSET_CREATE', 'Asset', 2, 'Created Toyota Forklift 5-Ton.', '127.0.0.1', '2026-06-24 08:45:00');
