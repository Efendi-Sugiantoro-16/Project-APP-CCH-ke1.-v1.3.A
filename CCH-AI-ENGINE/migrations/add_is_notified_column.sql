-- ═══════════════════════════════════════════════════════════════════════════════
-- Migration: Add is_notified Column to cchentrimas Table
-- Purpose: Track which status updates have been sent as Telegram notifications
-- Date: 2026-11-30
-- Bug Fix: #6 - Followup Dispatcher Notification Spam on Server Restart
-- ═══════════════════════════════════════════════════════════════════════════════

USE cch;

-- Step 1: Check if column already exists (safe migration)
SET @col_exists = 0;
SELECT COUNT(*) INTO @col_exists 
FROM information_schema.columns 
WHERE table_schema = 'cch' 
  AND table_name = 'cchentrimas' 
  AND column_name = 'is_notified';

-- Step 2: Add is_notified column only if it doesn't exist
SET @sql = IF(@col_exists = 0,
    'ALTER TABLE cchentrimas ADD COLUMN is_notified TINYINT(1) NOT NULL DEFAULT 0 COMMENT "Flag: 0=belum notifikasi, 1=sudah notifikasi Telegram"',
    'SELECT "Column is_notified already exists" AS message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Step 3: Create index for performance (only if doesn't exist)
SET @idx_exists = 0;
SELECT COUNT(*) INTO @idx_exists 
FROM information_schema.statistics 
WHERE table_schema = 'cch' 
  AND table_name = 'cchentrimas' 
  AND index_name = 'idx_cchentrimas_notification';

SET @sql = IF(@idx_exists = 0,
    'CREATE INDEX idx_cchentrimas_notification ON cchentrimas(ID_Pengaduan, Status_Update, is_notified, Tanggal_Update)',
    'SELECT "Index idx_cchentrimas_notification already exists" AS message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Step 4: Mark existing records as already notified (prevent spam on first run)
-- Only mark records that are likely already processed (older than 1 hour)
UPDATE cchentrimas 
SET is_notified = 1 
WHERE Status_Update IN ('102', '103', '104', '109')
  AND Tanggal_Update < DATE_SUB(NOW(), INTERVAL 1 HOUR)
  AND is_notified = 0;

-- Verification query: Check how many records are unnotified
SELECT 
    'Migration Status' AS info,
    Status_Update,
    COUNT(*) as total_records,
    SUM(CASE WHEN is_notified = 0 THEN 1 ELSE 0 END) as unnotified_count,
    SUM(CASE WHEN is_notified = 1 THEN 1 ELSE 0 END) as notified_count
FROM cchentrimas
WHERE Status_Update IN ('102', '103', '104', '109')
GROUP BY Status_Update
ORDER BY Status_Update;

-- ═══════════════════════════════════════════════════════════════════════════════
-- Migration Complete! 🎉
-- Next: Update followup_dispatcher.py to use is_notified flag
-- ═══════════════════════════════════════════════════════════════════════════════
