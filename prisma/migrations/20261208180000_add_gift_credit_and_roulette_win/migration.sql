-- Colonnes présentes dans schema.prisma sans migration (ajoutées via db push).
-- IF NOT EXISTS : sûr si la colonne existe déjà en production.
ALTER TABLE "Users" ADD COLUMN IF NOT EXISTS "giftCredit" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "newsletter_subscribers" ADD COLUMN IF NOT EXISTS "rouletteWin" BOOLEAN;
