-- Create database if not exists
CREATE DATABASE IF NOT EXISTS silentspeek_db;
USE silentspeek_db;

-- 1. users table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'USER',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. gestures table
CREATE TABLE IF NOT EXISTS gestures (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    description TEXT,
    meaning VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. prediction_history table
CREATE TABLE IF NOT EXISTS prediction_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    gesture_id INT NOT NULL,
    confidence DOUBLE NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (gesture_id) REFERENCES gestures(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. feedback table
CREATE TABLE IF NOT EXISTS feedback (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    message TEXT NOT NULL,
    rating INT CHECK (rating BETWEEN 1 AND 5),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed default gestures
INSERT INTO gestures (name, description, meaning) VALUES
('Open Palm', 'All fingers fully extended and spaced apart. Represents a greeting or stop signal.', 'Hello / Stop'),
('Closed Fist', 'All fingers curled tightly into the palm. Represents solidarity, strength, or confirmation.', 'Yes / Confirm'),
('Thumbs Up', 'Thumb pointing upwards, other fingers curled. Represents approval or agreement.', 'Like / Agree'),
('Thumbs Down', 'Thumb pointing downwards, other fingers curled. Represents disapproval or disagreement.', 'Dislike / Disagree'),
('Peace Sign', 'Index and middle fingers extended in a V-shape, others curled. Represents peace or victory.', 'Peace / Victory'),
('OK Sign', 'Thumb and index finger form a circle, other fingers extended. Represents approval or correctness.', 'OK / Correct'),
('Index Pointing', 'Index finger extended, other fingers curled. Used to point or request attention.', 'Point / Look'),
('Rock On', 'Index and pinky fingers extended, middle and ring fingers curled. Represents energy or rocking.', 'Rock / Energy');

-- Seed default admin user (password is 'admin123' hashed using BCrypt: $2a$10$wO3n/4m7X5U7c/4f2N5vxeD906G1j1rO9wL2u5jK2eH3t9K3k7wVq)
-- Note: BCrypt hash will match Spring Boot PasswordEncoder
INSERT INTO users (username, email, password, role) VALUES
('admin', 'admin@silentspeek.com', '$2a$10$wO3n/4m7X5U7c/4f2N5vxeD906G1j1rO9wL2u5jK2eH3t9K3k7wVq', 'ADMIN');
