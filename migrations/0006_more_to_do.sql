ALTER TYPE "public"."transaction_ref_type" ADD VALUE 'team';--> statement-breakpoint
CREATE TABLE "family_invite" (
	"family_id" text PRIMARY KEY NOT NULL,
	"code_hash" text NOT NULL,
	"expires_at" timestamp NOT NULL,
	CONSTRAINT "family_invite_code_hash_unique" UNIQUE("code_hash")
);
--> statement-breakpoint
CREATE TABLE "family_member" (
	"user_id" text PRIMARY KEY NOT NULL,
	"family_id" text NOT NULL,
	"joined_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "team_goal" (
	"id" text PRIMARY KEY NOT NULL,
	"parent_id" text NOT NULL,
	"title" text NOT NULL,
	"icon" text,
	"target" integer NOT NULL,
	"ended_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "child" ADD COLUMN "buddy_hat" text;--> statement-breakpoint
ALTER TABLE "child" ADD COLUMN "buddy_item" text;--> statement-breakpoint
ALTER TABLE "child" ADD COLUMN "paused_until" date;--> statement-breakpoint
ALTER TABLE "child" ADD COLUMN "goal_reward_id" text;--> statement-breakpoint
ALTER TABLE "chore" ADD COLUMN "days" integer[];--> statement-breakpoint
ALTER TABLE "chore" ADD COLUMN "rotation" text;--> statement-breakpoint
ALTER TABLE "chore" ADD COLUMN "rotation_offset" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "chore" ADD COLUMN "part_of_day" text;--> statement-breakpoint
ALTER TABLE "chore" ADD COLUMN "timer_minutes" integer;--> statement-breakpoint
ALTER TABLE "family_invite" ADD CONSTRAINT "family_invite_family_id_user_id_fk" FOREIGN KEY ("family_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "family_member" ADD CONSTRAINT "family_member_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "family_member" ADD CONSTRAINT "family_member_family_id_user_id_fk" FOREIGN KEY ("family_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "team_goal" ADD CONSTRAINT "team_goal_parent_id_user_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "one_team_goal_at_a_time" ON "team_goal" USING btree ("parent_id") WHERE "team_goal"."ended_at" is null;--> statement-breakpoint
ALTER TABLE "child" ADD CONSTRAINT "child_goal_reward_id_reward_id_fk" FOREIGN KEY ("goal_reward_id") REFERENCES "public"."reward"("id") ON DELETE set null ON UPDATE no action;