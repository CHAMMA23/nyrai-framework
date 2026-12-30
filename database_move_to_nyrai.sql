-- Move every table from the old `nvmrz` database into the new `nyrai` database (server.cfg now uses `nyrai`).
-- Run this ONCE, before starting the server, in phpMyAdmin (SQL tab) or the mysql client.
-- Fresh install with no old data? Skip this file and import database.sql instead.
-- RENAME TABLE moves the data instantly; nothing is copied or deleted. The empty `nvmrz` database is left behind.

CREATE DATABASE IF NOT EXISTS `nyrai` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

SET SESSION group_concat_max_len = 1000000;
SET @moves = (
    SELECT GROUP_CONCAT(CONCAT('`nvmrz`.`', TABLE_NAME, '` TO `nyrai`.`', TABLE_NAME, '`') SEPARATOR ', ')
    FROM information_schema.TABLES
    WHERE TABLE_SCHEMA = 'nvmrz' AND TABLE_TYPE = 'BASE TABLE'
);
SET @sql = IF(@moves IS NULL, 'SELECT ''No tables found in nvmrz'' AS result', CONCAT('RENAME TABLE ', @moves));
PREPARE move_tables FROM @sql;
EXECUTE move_tables;
DEALLOCATE PREPARE move_tables;

SELECT COUNT(*) AS tables_now_in_nyrai FROM information_schema.TABLES WHERE TABLE_SCHEMA = 'nyrai';
