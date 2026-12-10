-- ==============================================================================
-- HerCycle - PostgreSQL Database Schema Script
-- Database Name: hercycle_db
-- Run these statements inside the 'hercycle_db' database (NOT executed automatically)
-- ==============================================================================

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(180) NOT NULL,
    password_hash VARCHAR(255),
    auth_provider VARCHAR(20) NOT NULL DEFAULT 'LOCAL',
    google_id VARCHAR(255),
    avatar_url VARCHAR(500),
    default_cycle_length INTEGER NOT NULL DEFAULT 28,
    default_period_length INTEGER NOT NULL DEFAULT 5,
    date_of_birth DATE,
    reset_token VARCHAR(255),
    reset_token_expiry TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_users_email UNIQUE (email),
    CONSTRAINT uq_users_google_id UNIQUE (google_id),
    CONSTRAINT chk_users_cycle_len CHECK (default_cycle_length BETWEEN 18 AND 60),
    CONSTRAINT chk_users_period_len CHECK (default_period_length BETWEEN 1 AND 15)
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users (email);
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_google_id ON users (google_id);

-- 2. Period Records Table
CREATE TABLE IF NOT EXISTS period_records (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE,
    bleeding_duration_days INTEGER,
    cycle_length_days INTEGER,
    flow_intensity VARCHAR(20) DEFAULT 'MODERATE',
    experienced_pain_previous_cycle BOOLEAN NOT NULL DEFAULT FALSE,
    predicted_next_start_date DATE,
    manual_predicted_next_start_date DATE,
    notes TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_period_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT chk_period_dates CHECK (end_date IS NULL OR end_date >= start_date),
    CONSTRAINT chk_period_bleeding CHECK (bleeding_duration_days IS NULL OR bleeding_duration_days BETWEEN 1 AND 30)
);

CREATE INDEX IF NOT EXISTS idx_period_user_start ON period_records (user_id, start_date DESC);
CREATE INDEX IF NOT EXISTS idx_period_user_end ON period_records (user_id, end_date);

-- 3. Daily Symptom Records Table
CREATE TABLE IF NOT EXISTS daily_symptom_records (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    period_record_id BIGINT,
    record_date DATE NOT NULL,
    pain_intensity VARCHAR(30) NOT NULL DEFAULT 'NO_PAIN',
    pain_start_date DATE,
    pain_end_date DATE,
    pain_before_period BOOLEAN NOT NULL DEFAULT FALSE,
    pain_during_period BOOLEAN NOT NULL DEFAULT FALSE,
    pain_after_period BOOLEAN NOT NULL DEFAULT FALSE,
    experienced_pain_previous_cycle BOOLEAN NOT NULL DEFAULT FALSE,
    other_symptom_text VARCHAR(255),
    notes TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_symptom_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_symptom_period FOREIGN KEY (period_record_id) REFERENCES period_records (id) ON DELETE SET NULL,
    CONSTRAINT chk_symptom_pain_dates CHECK (pain_end_date IS NULL OR pain_start_date IS NULL OR pain_end_date >= pain_start_date)
);

CREATE INDEX IF NOT EXISTS idx_symptom_user_date ON daily_symptom_records (user_id, record_date DESC);
CREATE INDEX IF NOT EXISTS idx_symptom_user_pain ON daily_symptom_records (user_id, pain_intensity);

-- 4. Daily Symptom Items Table (Normalized ElementCollection for symptoms)
CREATE TABLE IF NOT EXISTS daily_symptom_items (
    symptom_record_id BIGINT NOT NULL,
    symptom_type VARCHAR(50) NOT NULL,
    PRIMARY KEY (symptom_record_id, symptom_type),
    CONSTRAINT fk_symptom_item_record FOREIGN KEY (symptom_record_id) REFERENCES daily_symptom_records (id) ON DELETE CASCADE
);

-- 5. Cycle Histories Table
CREATE TABLE IF NOT EXISTS cycle_histories (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    period_record_id BIGINT,
    cycle_number INTEGER NOT NULL,
    cycle_start_date DATE NOT NULL,
    cycle_end_date DATE,
    period_end_date DATE,
    cycle_length_days INTEGER,
    bleeding_duration_days INTEGER,
    predicted_next_start_date DATE,
    manual_override_date DATE,
    had_pain BOOLEAN NOT NULL DEFAULT FALSE,
    max_pain_intensity VARCHAR(30) DEFAULT 'NO_PAIN',
    notes TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_cycle_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_cycle_period FOREIGN KEY (period_record_id) REFERENCES period_records (id) ON DELETE CASCADE,
    CONSTRAINT uq_cycle_period_record UNIQUE (period_record_id)
);

CREATE INDEX IF NOT EXISTS idx_cycle_user_start ON cycle_histories (user_id, cycle_start_date DESC);
CREATE UNIQUE INDEX IF NOT EXISTS idx_cycle_period_record ON cycle_histories (period_record_id);

-- 6. User Activity Logs Table (Login, Logout & Account Actions Audit Trail)
CREATE TABLE IF NOT EXISTS user_activity_logs (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    user_email VARCHAR(180) NOT NULL,
    action_type VARCHAR(50) NOT NULL,
    description TEXT,
    ip_address VARCHAR(64),
    user_agent VARCHAR(500),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_activity_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_activity_user_created ON user_activity_logs (user_id, created_at DESC);
