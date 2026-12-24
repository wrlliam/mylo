ALTER TABLE "child" ADD COLUMN IF NOT EXISTS "screen" jsonb;--> statement-breakpoint
ALTER TABLE "chore" ADD COLUMN IF NOT EXISTS "icon" text;--> statement-breakpoint
ALTER TABLE "reward" ADD COLUMN IF NOT EXISTS "redemption_limit_type" text;--> statement-breakpoint
ALTER TABLE "reward" ADD COLUMN IF NOT EXISTS "redemption_limit_count" integer;