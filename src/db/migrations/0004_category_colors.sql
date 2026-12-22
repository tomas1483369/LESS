-- Colores de categoría (paleta de Google, 16 tonos): las categorías iniciales reciben su color
-- nuevo solo si todavía tienen el color de fábrica; las que el autor cambió se respetan.
UPDATE `categories` SET `tone` = 'petroleo', `updated_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE `name` = 'Inversión' AND `type` = 'income' AND `tone` = 'menta';--> statement-breakpoint
UPDATE `categories` SET `tone` = 'vino', `updated_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE `name` = 'Regalos' AND `type` = 'income' AND `tone` = 'rosa';--> statement-breakpoint
UPDATE `categories` SET `tone` = 'fucsia', `updated_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE `name` = 'Ropa' AND `type` = 'expense' AND `tone` = 'rosa';--> statement-breakpoint
UPDATE `categories` SET `tone` = 'durazno', `updated_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE `name` = 'Casa' AND `type` = 'expense' AND `tone` = 'arena';--> statement-breakpoint
UPDATE `categories` SET `tone` = 'vino', `updated_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE `name` = 'Regalos' AND `type` = 'expense' AND `tone` = 'rosa';--> statement-breakpoint
UPDATE `categories` SET `tone` = 'indigo', `updated_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE `name` = 'Viaje' AND `type` = 'expense' AND `tone` = 'cielo';--> statement-breakpoint
UPDATE `categories` SET `tone` = 'acero', `updated_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE `name` = 'Educación' AND `type` = 'expense' AND `tone` = 'lila';--> statement-breakpoint
UPDATE `categories` SET `tone` = 'coral', `updated_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE `name` = 'Comida' AND `type` = 'expense' AND `tone` = 'durazno';--> statement-breakpoint
UPDATE `categories` SET `tone` = 'cafe', `updated_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE `name` = 'Trabajo' AND `type` = 'expense' AND `tone` = 'pizarra';--> statement-breakpoint
UPDATE `categories` SET `tone` = 'petroleo', `updated_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE `name` = 'Electrónica' AND `type` = 'expense' AND `tone` = 'pizarra';--> statement-breakpoint
UPDATE `categories` SET `tone` = 'lima', `updated_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE `name` = 'Deporte' AND `type` = 'expense' AND `tone` = 'hoja';--> statement-breakpoint
UPDATE `categories` SET `tone` = 'arena', `updated_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE `name` = 'Restaurante' AND `type` = 'expense' AND `tone` = 'durazno';--> statement-breakpoint
UPDATE `categories` SET `tone` = 'hoja', `updated_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE `name` = 'Comunicaciones' AND `type` = 'expense' AND `tone` = 'cielo';
