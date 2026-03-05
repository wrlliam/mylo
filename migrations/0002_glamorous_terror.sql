CREATE TYPE "public"."assignment_type" AS ENUM('all', 'specific', 'age_range');--> statement-breakpoint
CREATE TYPE "public"."completion_status" AS ENUM('pending', 'submitted', 'approved', 'rejected');--> statement-breakpoint
CREATE TYPE "public"."recurring_type" AS ENUM('none', 'daily', 'weekly', 'monthly');--> statement-breakpoint
CREATE TYPE "public"."redemption_status" AS ENUM('pending', 'approved', 'rejected');--> statement-breakpoint
CREATE TYPE "public"."transaction_ref_type" AS ENUM('chore', 'reward', 'manual');--> statement-breakpoint
CREATE TABLE "child" (
	"id" text PRIMARY KEY NOT NULL,
	"parent_id" text NOT NULL,
	"name" text NOT NULL,
	"age" integer,
	"pin" text,
	"pin_enabled" boolean DEFAULT false NOT NULL,
	"icon_seed" text DEFAULT 'default' NOT NULL,
	"icon_style" text DEFAULT 'bottts-neutral' NOT NULL,
	"point_balance" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "child_session" (
	"id" text PRIMARY KEY NOT NULL,
	"token" text NOT NULL,
	"child_id" text NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "child_session_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "chore" (
	"id" text PRIMARY KEY NOT NULL,
	"parent_id" text NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"point_value" integer DEFAULT 10 NOT NULL,
	"requires_photo" boolean DEFAULT false NOT NULL,
	"auto_complete" boolean DEFAULT false NOT NULL,
	"assignment_type" "assignment_type" DEFAULT 'all' NOT NULL,
	"min_age" integer,
	"max_age" integer,
	"is_active" boolean DEFAULT true NOT NULL,
	"is_hidden" boolean DEFAULT false NOT NULL,
	"recurring_type" "recurring_type" DEFAULT 'none' NOT NULL,
	"recurring_day_of_week" integer,
	"recurring_day_of_month" integer,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "chore_assignment" (
	"id" text PRIMARY KEY NOT NULL,
	"chore_id" text NOT NULL,
	"child_id" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "chore_completion" (
	"id" text PRIMARY KEY NOT NULL,
	"chore_id" text NOT NULL,
	"child_id" text NOT NULL,
	"status" "completion_status" DEFAULT 'submitted' NOT NULL,
	"photo_url" text,
	"points_awarded" integer,
	"submitted_at" timestamp DEFAULT now() NOT NULL,
	"reviewed_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "point_transaction" (
	"id" text PRIMARY KEY NOT NULL,
	"child_id" text NOT NULL,
	"amount" integer NOT NULL,
	"reason" text,
	"reference_id" text,
	"reference_type" "transaction_ref_type",
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "reward" (
	"id" text PRIMARY KEY NOT NULL,
	"parent_id" text NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"point_cost" integer DEFAULT 50 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"icon" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "reward_redemption" (
	"id" text PRIMARY KEY NOT NULL,
	"reward_id" text NOT NULL,
	"child_id" text NOT NULL,
	"status" "redemption_status" DEFAULT 'pending' NOT NULL,
	"points_spent" integer NOT NULL,
	"redeemed_at" timestamp DEFAULT now() NOT NULL,
	"reviewed_at" timestamp
);
--> statement-breakpoint
ALTER TABLE "parent_account" ADD COLUMN "pin_enabled" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "child" ADD CONSTRAINT "child_parent_id_user_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "child_session" ADD CONSTRAINT "child_session_child_id_child_id_fk" FOREIGN KEY ("child_id") REFERENCES "public"."child"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chore" ADD CONSTRAINT "chore_parent_id_user_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chore_assignment" ADD CONSTRAINT "chore_assignment_chore_id_chore_id_fk" FOREIGN KEY ("chore_id") REFERENCES "public"."chore"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chore_assignment" ADD CONSTRAINT "chore_assignment_child_id_child_id_fk" FOREIGN KEY ("child_id") REFERENCES "public"."child"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chore_completion" ADD CONSTRAINT "chore_completion_chore_id_chore_id_fk" FOREIGN KEY ("chore_id") REFERENCES "public"."chore"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chore_completion" ADD CONSTRAINT "chore_completion_child_id_child_id_fk" FOREIGN KEY ("child_id") REFERENCES "public"."child"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "point_transaction" ADD CONSTRAINT "point_transaction_child_id_child_id_fk" FOREIGN KEY ("child_id") REFERENCES "public"."child"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reward" ADD CONSTRAINT "reward_parent_id_user_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reward_redemption" ADD CONSTRAINT "reward_redemption_reward_id_reward_id_fk" FOREIGN KEY ("reward_id") REFERENCES "public"."reward"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reward_redemption" ADD CONSTRAINT "reward_redemption_child_id_child_id_fk" FOREIGN KEY ("child_id") REFERENCES "public"."child"("id") ON DELETE cascade ON UPDATE no action;