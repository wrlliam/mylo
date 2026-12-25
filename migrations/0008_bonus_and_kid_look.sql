CREATE TABLE "bonus" (
	"id" text PRIMARY KEY NOT NULL,
	"parent_id" text NOT NULL,
	"title" text NOT NULL,
	"icon" text,
	"points" integer NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "child" ADD COLUMN "kid_look" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "bonus" ADD CONSTRAINT "bonus_parent_id_user_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;