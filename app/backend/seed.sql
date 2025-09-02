CREATE DATABASE IF NOT EXISTS namesdb CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE namesdb;

CREATE TABLE IF NOT EXISTS names (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO names (name) VALUES ('Aisha'), ('Bilal'), ('Hassan'), ('Maria'), ('Omar');
