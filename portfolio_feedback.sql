-- Portfolio Feedback tables
-- IMPORTANT: In phpMyAdmin, select portfolio_feedback_db first, then import this file.
-- This file intentionally contains no CREATE DATABASE or USE statements.

CREATE TABLE IF NOT EXISTS portfolio_comments (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    parent_id BIGINT UNSIGNED NULL,
    name VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_portfolio_comments_parent_created (parent_id, created_at),
    CONSTRAINT fk_portfolio_comments_parent
        FOREIGN KEY (parent_id) REFERENCES portfolio_comments (id)
        ON DELETE CASCADE
) ENGINE=InnoDB
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS portfolio_ratings (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    session_key CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    rating TINYINT UNSIGNED NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_portfolio_ratings_session (session_key),
    CONSTRAINT chk_portfolio_ratings_range CHECK (rating BETWEEN 1 AND 5)
) ENGINE=InnoDB
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
