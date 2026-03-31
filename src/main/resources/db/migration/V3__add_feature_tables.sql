-- V3: Add tables for favorites, vehicles, waitlist, sessions, loyalty, maintenance, audit, photos, price history

-- Favorites
CREATE TABLE IF NOT EXISTS favorites (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    station_id BIGINT NOT NULL,
    notify_on_available BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_favorite_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_favorite_station FOREIGN KEY (station_id) REFERENCES stations(id) ON DELETE CASCADE,
    CONSTRAINT uq_user_station_favorite UNIQUE (user_id, station_id),
    INDEX idx_favorite_user (user_id),
    INDEX idx_favorite_station (station_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Vehicles
CREATE TABLE IF NOT EXISTS vehicles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    model VARCHAR(255) NOT NULL,
    battery_capacity_kwh DOUBLE,
    connector_type VARCHAR(20),
    consumption_per_km DOUBLE,
    license_plate VARCHAR(50),
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_vehicle_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_vehicle_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Waitlist entries
CREATE TABLE IF NOT EXISTS waitlist_entries (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    station_id BIGINT NOT NULL,
    charger_type VARCHAR(20),
    status VARCHAR(20) NOT NULL DEFAULT 'WAITING',
    notified_at DATETIME(6),
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_waitlist_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_waitlist_station FOREIGN KEY (station_id) REFERENCES stations(id) ON DELETE CASCADE,
    INDEX idx_waitlist_user (user_id),
    INDEX idx_waitlist_station_status (station_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Charging sessions
CREATE TABLE IF NOT EXISTS charging_sessions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_id BIGINT NOT NULL UNIQUE,
    user_id BIGINT NOT NULL,
    slot_id BIGINT NOT NULL,
    station_id BIGINT NOT NULL,
    start_battery_percent DOUBLE,
    current_battery_percent DOUBLE,
    target_battery_percent DOUBLE DEFAULT 80,
    status VARCHAR(20) NOT NULL DEFAULT 'CHARGING',
    energy_delivered_kwh DOUBLE DEFAULT 0,
    cost_accumulated DECIMAL(10,2) DEFAULT 0,
    started_at DATETIME(6),
    ended_at DATETIME(6),
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_session_booking FOREIGN KEY (booking_id) REFERENCES bookings(id),
    CONSTRAINT fk_session_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT fk_session_slot FOREIGN KEY (slot_id) REFERENCES charging_slots(id),
    CONSTRAINT fk_session_station FOREIGN KEY (station_id) REFERENCES stations(id),
    INDEX idx_session_user (user_id),
    INDEX idx_session_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Loyalty accounts
CREATE TABLE IF NOT EXISTS loyalty_accounts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    points_balance INT NOT NULL DEFAULT 0,
    lifetime_points INT NOT NULL DEFAULT 0,
    tier VARCHAR(20) NOT NULL DEFAULT 'BRONZE',
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_loyalty_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_loyalty_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Loyalty transactions
CREATE TABLE IF NOT EXISTS loyalty_transactions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    loyalty_account_id BIGINT NOT NULL,
    points INT NOT NULL,
    type VARCHAR(20) NOT NULL,
    description VARCHAR(255),
    reference_id BIGINT,
    created_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_ltx_account FOREIGN KEY (loyalty_account_id) REFERENCES loyalty_accounts(id) ON DELETE CASCADE,
    INDEX idx_ltx_account (loyalty_account_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Maintenance tickets
CREATE TABLE IF NOT EXISTS maintenance_tickets (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    station_id BIGINT NOT NULL,
    slot_id BIGINT,
    reported_by BIGINT NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'OPEN',
    priority VARCHAR(20) NOT NULL DEFAULT 'MEDIUM',
    resolved_at DATETIME(6),
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_ticket_station FOREIGN KEY (station_id) REFERENCES stations(id) ON DELETE CASCADE,
    CONSTRAINT fk_ticket_slot FOREIGN KEY (slot_id) REFERENCES charging_slots(id),
    CONSTRAINT fk_ticket_reporter FOREIGN KEY (reported_by) REFERENCES users(id),
    INDEX idx_ticket_station (station_id),
    INDEX idx_ticket_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Audit logs
CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT,
    user_name VARCHAR(255),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100),
    entity_id BIGINT,
    details TEXT,
    ip_address VARCHAR(50),
    created_at DATETIME(6) NOT NULL,
    INDEX idx_audit_user (user_id),
    INDEX idx_audit_action (action),
    INDEX idx_audit_entity (entity_type, entity_id),
    INDEX idx_audit_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Price history
CREATE TABLE IF NOT EXISTS price_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    slot_id BIGINT NOT NULL,
    station_id BIGINT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    multiplier DOUBLE NOT NULL DEFAULT 1.0,
    demand_level VARCHAR(20),
    recorded_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_ph_slot FOREIGN KEY (slot_id) REFERENCES charging_slots(id) ON DELETE CASCADE,
    CONSTRAINT fk_ph_station FOREIGN KEY (station_id) REFERENCES stations(id) ON DELETE CASCADE,
    INDEX idx_ph_slot (slot_id),
    INDEX idx_ph_station_time (station_id, recorded_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Referrals
CREATE TABLE IF NOT EXISTS referrals (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    referrer_id BIGINT NOT NULL,
    referee_id BIGINT,
    referral_code VARCHAR(50) NOT NULL UNIQUE,
    bonus_points INT NOT NULL DEFAULT 100,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_referral_referrer FOREIGN KEY (referrer_id) REFERENCES users(id),
    CONSTRAINT fk_referral_referee FOREIGN KEY (referee_id) REFERENCES users(id),
    INDEX idx_referral_code (referral_code),
    INDEX idx_referral_referrer (referrer_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Alter users table
ALTER TABLE users ADD COLUMN avatar_url VARCHAR(500) AFTER role;
ALTER TABLE users ADD COLUMN banned BOOLEAN NOT NULL DEFAULT FALSE AFTER avatar_url;
ALTER TABLE users ADD COLUMN ban_reason VARCHAR(500) AFTER banned;
ALTER TABLE users ADD COLUMN locale VARCHAR(10) NOT NULL DEFAULT 'en' AFTER ban_reason;
ALTER TABLE users ADD COLUMN dark_mode BOOLEAN NOT NULL DEFAULT FALSE AFTER locale;

-- Alter stations table
ALTER TABLE stations ADD COLUMN cover_image_url VARCHAR(500) AFTER total_reviews;
ALTER TABLE stations ADD COLUMN photos TEXT AFTER cover_image_url;

-- Alter bookings table
ALTER TABLE bookings ADD COLUMN qr_code TEXT AFTER status;
ALTER TABLE bookings ADD COLUMN check_in_at DATETIME(6) AFTER qr_code;
ALTER TABLE bookings ADD COLUMN checked_in BOOLEAN NOT NULL DEFAULT FALSE AFTER check_in_at;
ALTER TABLE bookings ADD COLUMN loyalty_points_earned INT DEFAULT 0 AFTER checked_in;
ALTER TABLE bookings ADD COLUMN discount_amount DECIMAL(10,2) DEFAULT 0 AFTER loyalty_points_earned;
