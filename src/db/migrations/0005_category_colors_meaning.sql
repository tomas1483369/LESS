-- Colores con significado (2026-12-21): seis categorías iniciales cambian a un color que va
-- con su categoría. Solo si todavía tienen el color que les dio la 0004 (se respetan los cambios del autor).
UPDATE `categories` SET `tone` = 'hoja', `updated_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE `name` = 'Supermercado' AND `type` = 'expense' AND `tone` = 'lila';--> statement-breakpoint
UPDATE `categories` SET `tone` = 'lila', `updated_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE `name` = 'Entretenimiento' AND `type` = 'expense' AND `tone` = 'menta';--> statement-breakpoint
UPDATE `categories` SET `tone` = 'petroleo', `updated_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE `name` = 'Viaje' AND `type` = 'expense' AND `tone` = 'indigo';--> statement-breakpoint
UPDATE `categories` SET `tone` = 'indigo', `updated_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE `name` = 'Educación' AND `type` = 'expense' AND `tone` = 'acero';--> statement-breakpoint
UPDATE `categories` SET `tone` = 'acero', `updated_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE `name` = 'Electrónica' AND `type` = 'expense' AND `tone` = 'petroleo';--> statement-breakpoint
UPDATE `categories` SET `tone` = 'menta', `updated_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE `name` = 'Comunicaciones' AND `type` = 'expense' AND `tone` = 'hoja';
