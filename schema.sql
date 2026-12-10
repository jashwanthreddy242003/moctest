-- =======================================================
-- Mock Test Platform - MySQL Schema & Database Setup
-- Database: mocktest_platform
-- =======================================================

CREATE DATABASE IF NOT EXISTS `mocktest_platform` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `mocktest_platform`;

-- Accounts used by the login and registration API
CREATE TABLE IF NOT EXISTS `users` (
  `id` VARCHAR(64) PRIMARY KEY,
  `name` VARCHAR(128) NOT NULL,
  `email` VARCHAR(255) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` VARCHAR(32) NOT NULL DEFAULT 'student',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 1. Exams Table
CREATE TABLE IF NOT EXISTS `exams` (
  `id` VARCHAR(64) PRIMARY KEY,
  `title` VARCHAR(255) NOT NULL,
  `category_id` VARCHAR(64) NOT NULL,
  `category_name` VARCHAR(128) NOT NULL,
  `subcategory_name` VARCHAR(128) DEFAULT '',
  `description` TEXT,
  `duration_minutes` INT NOT NULL DEFAULT 60,
  `total_marks` INT NOT NULL DEFAULT 100,
  `passing_marks` INT NOT NULL DEFAULT 40,
  `negative_marking_ratio` DECIMAL(5, 3) NOT NULL DEFAULT 0.333,
  `marks_per_question` DECIMAL(5, 2) NOT NULL DEFAULT 1.00,
  `difficulty` VARCHAR(32) DEFAULT 'Moderate',
  `badge` VARCHAR(64) DEFAULT '',
  `is_popular` BOOLEAN DEFAULT FALSE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Subjects Table
CREATE TABLE IF NOT EXISTS `subjects` (
  `id` VARCHAR(64) PRIMARY KEY,
  `exam_id` VARCHAR(64) NOT NULL,
  `name` VARCHAR(128) NOT NULL,
  `description` VARCHAR(255) DEFAULT '',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_subjects_exam_id` (`exam_id`),
  FOREIGN KEY (`exam_id`) REFERENCES `exams`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Questions Table
CREATE TABLE IF NOT EXISTS `questions` (
  `id` VARCHAR(64) PRIMARY KEY,
  `exam_id` VARCHAR(64) NOT NULL,
  `subject_id` VARCHAR(64) NOT NULL,
  `question_text` TEXT NOT NULL,
  `option_a` TEXT NOT NULL,
  `option_b` TEXT NOT NULL,
  `option_c` TEXT NOT NULL,
  `option_d` TEXT NOT NULL,
  `correct_answer_index` TINYINT NOT NULL COMMENT '0 for A, 1 for B, 2 for C, 3 for D',
  `explanation` TEXT,
  `difficulty` ENUM('Easy', 'Medium', 'Hard') DEFAULT 'Medium',
  `marks` DECIMAL(5, 2) NOT NULL DEFAULT 1.00,
  `negative_marks` DECIMAL(5, 2) NOT NULL DEFAULT 0.33,
  `topic_name` VARCHAR(128) DEFAULT '',
  `question_year` INT DEFAULT NULL,
  `paper_name` VARCHAR(255) DEFAULT '',
  `source` ENUM('Previous Paper', 'Practice', 'Custom') DEFAULT 'Practice',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_questions_exam_id` (`exam_id`),
  INDEX `idx_questions_subject_id` (`subject_id`),
  FOREIGN KEY (`exam_id`) REFERENCES `exams`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`subject_id`) REFERENCES `subjects`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `previous_papers` (
  `id` VARCHAR(64) PRIMARY KEY,
  `exam_id` VARCHAR(64) NOT NULL,
  `paper_name` VARCHAR(255) NOT NULL,
  `year` INT NOT NULL,
  `subject` VARCHAR(128) DEFAULT '',
  `difficulty` VARCHAR(32) DEFAULT 'Medium',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_previous_papers_exam_id` (`exam_id`),
  FOREIGN KEY (`exam_id`) REFERENCES `exams`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `tricks_tips` (
  `id` VARCHAR(64) PRIMARY KEY,
  `exam_id` VARCHAR(64) NOT NULL,
  `subject` VARCHAR(128) NOT NULL,
  `topic` VARCHAR(128) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `code_word` VARCHAR(255) DEFAULT '',
  `explanation` TEXT,
  `example` TEXT,
  `notes` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_tricks_exam_subject` (`exam_id`, `subject`),
  FOREIGN KEY (`exam_id`) REFERENCES `exams`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `test_configs` (
  `id` VARCHAR(64) PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `exam_id` VARCHAR(64) NOT NULL,
  `question_count` INT NOT NULL,
  `duration_seconds` INT NOT NULL,
  `difficulty_distribution` JSON,
  `subjects` JSON,
  `topics` JSON,
  `source` ENUM('Previous Paper', 'Practice', 'Custom') DEFAULT 'Practice',
  `randomize_questions` BOOLEAN DEFAULT TRUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_test_configs_exam_id` (`exam_id`),
  FOREIGN KEY (`exam_id`) REFERENCES `exams`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Test Attempts Table
CREATE TABLE IF NOT EXISTS `test_attempts` (
  `id` VARCHAR(64) PRIMARY KEY,
  `user_id` VARCHAR(64) NOT NULL,
  `user_name` VARCHAR(128) NOT NULL,
  `exam_id` VARCHAR(64) NOT NULL,
  `exam_title` VARCHAR(255) NOT NULL,
  `subject_id` VARCHAR(64) DEFAULT NULL,
  `subject_name` VARCHAR(128) DEFAULT NULL,
  `total_questions` INT NOT NULL,
  `attempted_count` INT NOT NULL,
  `correct_count` INT NOT NULL,
  `incorrect_count` INT NOT NULL,
  `skipped_count` INT NOT NULL,
  `marked_review_count` INT DEFAULT 0,
  `score` DECIMAL(6, 2) NOT NULL,
  `max_score` DECIMAL(6, 2) NOT NULL,
  `percentage` DECIMAL(5, 2) NOT NULL,
  `accuracy_percentage` DECIMAL(5, 2) NOT NULL,
  `time_taken_seconds` INT NOT NULL,
  `source_draft_id` VARCHAR(64) DEFAULT NULL,
  `percentile_rank` DECIMAL(5, 2) DEFAULT 0.00,
  `rank_estimate` VARCHAR(64) DEFAULT '',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_attempts_user_id` (`user_id`),
  INDEX `idx_attempts_exam_id` (`exam_id`),
  UNIQUE INDEX `uq_attempts_source_draft_id` (`source_draft_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. Student Question Responses Table
CREATE TABLE IF NOT EXISTS `student_responses` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `attempt_id` VARCHAR(64) NOT NULL,
  `question_id` VARCHAR(64) NOT NULL,
  `selected_option` INT DEFAULT NULL,
  `correct_answer_index` INT NOT NULL,
  `is_correct` BOOLEAN NOT NULL DEFAULT FALSE,
  `is_marked_for_review` BOOLEAN NOT NULL DEFAULT FALSE,
  `time_spent_seconds` INT DEFAULT 0,
  `marks_awarded` DECIMAL(5, 2) DEFAULT 0.00,
  INDEX `idx_resp_attempt_id` (`attempt_id`),
  FOREIGN KEY (`attempt_id`) REFERENCES `test_attempts`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `attempt_drafts` (
  `id` VARCHAR(64) PRIMARY KEY,
  `user_id` VARCHAR(64) NOT NULL,
  `exam_id` VARCHAR(64) NOT NULL,
  `subject_id` VARCHAR(64) DEFAULT NULL,
  `paper_name` VARCHAR(255) DEFAULT '',
  `question_ids` JSON NOT NULL,
  `question_states` JSON NOT NULL,
  `current_index` INT NOT NULL DEFAULT 0,
  `expires_at` TIMESTAMP NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_attempt_drafts_owner_scope` (`user_id`, `exam_id`, `subject_id`, `paper_name`),
  INDEX `idx_attempt_drafts_expiration` (`expires_at`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`exam_id`) REFERENCES `exams`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `exams` (
  `id`, `title`, `category_id`, `category_name`, `subcategory_name`, `description`,
  `duration_minutes`, `total_marks`, `passing_marks`, `negative_marking_ratio`,
  `marks_per_question`, `difficulty`, `badge`, `is_popular`
) VALUES
  ('exam-tg-eapcet-bipc', 'TG EAPCET Agriculture & Pharmacy (BiPC) Mock Test',
   'cat-competitive', 'Competitive Exams', 'TG EAPCET',
   'Telangana EAPCET Agriculture & Pharmacy entrance preparation for Botany, Zoology, Physics, and Chemistry.',
   30, 160, 40, 0, 1, 'Moderate', 'Telangana BiPC', TRUE),
  ('exam-ap-eapcet-bipc', 'AP EAPCET Agriculture & Pharmacy (BiPC) Mock Test',
   'cat-competitive', 'Competitive Exams', 'AP EAPCET',
   'Andhra Pradesh EAPCET Agriculture & Pharmacy entrance preparation for Botany, Zoology, Physics, and Chemistry.',
   30, 160, 40, 0, 1, 'Moderate', 'Andhra BiPC', TRUE)
ON DUPLICATE KEY UPDATE
  `title` = VALUES(`title`),
  `category_id` = VALUES(`category_id`),
  `category_name` = VALUES(`category_name`),
  `subcategory_name` = VALUES(`subcategory_name`),
  `description` = VALUES(`description`);

INSERT INTO `subjects` (`id`, `exam_id`, `name`, `description`) VALUES
  ('sub-tg-botany', 'exam-tg-eapcet-bipc', 'Botany', 'Plant diversity, structure, physiology, genetics, and ecology'),
  ('sub-tg-zoology', 'exam-tg-eapcet-bipc', 'Zoology', 'Animal diversity, human physiology, genetics, and evolution'),
  ('sub-tg-physics', 'exam-tg-eapcet-bipc', 'Physics', 'Mechanics, electricity, magnetism, optics, and modern physics'),
  ('sub-tg-chemistry', 'exam-tg-eapcet-bipc', 'Chemistry', 'Physical, inorganic, and organic chemistry'),
  ('sub-ap-bipc-botany', 'exam-ap-eapcet-bipc', 'Botany', 'Plant diversity, structure, physiology, genetics, and ecology'),
  ('sub-ap-bipc-zoology', 'exam-ap-eapcet-bipc', 'Zoology', 'Animal diversity, human physiology, genetics, and evolution'),
  ('sub-ap-bipc-physics', 'exam-ap-eapcet-bipc', 'Physics', 'Mechanics, electricity, magnetism, optics, and modern physics'),
  ('sub-ap-bipc-chemistry', 'exam-ap-eapcet-bipc', 'Chemistry', 'Physical, inorganic, and organic chemistry')
ON DUPLICATE KEY UPDATE
  `exam_id` = VALUES(`exam_id`),
  `name` = VALUES(`name`),
  `description` = VALUES(`description`);

UPDATE `exams`
SET `category_id` = 'cat-competitive', `category_name` = 'Competitive Exams'
WHERE `category_id` = 'csv-import' OR `category_name` = 'Imported Exams';

UPDATE `exams`
SET `title` = 'TG EAPCET Engineering (MPC) Mock Test',
    `category_id` = 'cat-competitive',
    `category_name` = 'Competitive Exams',
    `subcategory_name` = 'TG EAPCET',
    `description` = 'Telangana Engineering, Agriculture & Pharmacy Common Entrance Test for the Mathematics, Physics, and Chemistry (MPC) stream.',
    `badge` = 'Telangana EAPCET'
WHERE `id` = 'exam-ts-eamcet';

UPDATE `exams`
SET `title` = 'AP EAPCET Engineering (MPC) Mock Test',
    `category_id` = 'cat-competitive',
    `category_name` = 'Competitive Exams',
    `subcategory_name` = 'AP EAPCET',
    `description` = 'Andhra Pradesh Engineering, Agriculture & Pharmacy Common Entrance Test for the Mathematics, Physics, and Chemistry (MPC) stream.',
    `badge` = 'Andhra EAPCET'
WHERE `id` = 'exam-ap-eamcet';

UPDATE `subjects` SET `name` = 'Mathematics (MPC)' WHERE `id` IN ('sub-ts-math', 'sub-ap-math');
UPDATE `subjects` SET `name` = 'Physics (MPC)' WHERE `id` IN ('sub-ts-physics', 'sub-ap-physics');
UPDATE `subjects` SET `name` = 'Chemistry (MPC)' WHERE `id` IN ('sub-ts-chemistry', 'sub-ap-chemistry');
