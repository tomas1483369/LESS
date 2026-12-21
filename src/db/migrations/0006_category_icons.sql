-- Íconos (2026-12-21): Restaurante pasa a cubiertos (antes estrella) y Recompensas a estrella
-- (antes trofeo). Solo si todavía tienen el ícono de fábrica.
UPDATE `categories` SET `icon` = 'restaurant', `updated_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE `name` = 'Restaurante' AND `type` = 'expense' AND `icon` = 'star';--> statement-breakpoint
UPDATE `categories` SET `icon` = 'star', `updated_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE `name` = 'Recompensas' AND `type` = 'income' AND `icon` = 'award';
