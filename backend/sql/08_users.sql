-- ==============================================================================
-- KIDNEY EXCHANGE & BLOOD BANK MANAGEMENT SYSTEM
-- Student: Mehrbarzin Rostami | ID: 402405013
-- 08_users.sql: Pre-created Application Users with Roles
-- ==============================================================================

-- Password for all seed users is: admin123
-- Hash: $2b$12$at3fhoi9WuHRMIKdMwXXwOqSdZdNyKo3MjTbmI/kvgIb6tFnuzuRe

INSERT INTO app_user (username, password_hash, role, hospital_id) VALUES
('admin', '$2b$12$at3fhoi9WuHRMIKdMwXXwOqSdZdNyKo3MjTbmI/kvgIb6tFnuzuRe', 'admin', NULL),
('coordinator_kerman', '$2b$12$at3fhoi9WuHRMIKdMwXXwOqSdZdNyKo3MjTbmI/kvgIb6tFnuzuRe', 'coordinator', 1),
('coordinator_tehran', '$2b$12$at3fhoi9WuHRMIKdMwXXwOqSdZdNyKo3MjTbmI/kvgIb6tFnuzuRe', 'coordinator', 2),
('doctor_kerman', '$2b$12$at3fhoi9WuHRMIKdMwXXwOqSdZdNyKo3MjTbmI/kvgIb6tFnuzuRe', 'doctor', 1),
('nurse_kerman', '$2b$12$at3fhoi9WuHRMIKdMwXXwOqSdZdNyKo3MjTbmI/kvgIb6tFnuzuRe', 'nurse', 1),
('viewer_general', '$2b$12$at3fhoi9WuHRMIKdMwXXwOqSdZdNyKo3MjTbmI/kvgIb6tFnuzuRe', 'viewer', NULL)
ON CONFLICT (username) DO NOTHING;
