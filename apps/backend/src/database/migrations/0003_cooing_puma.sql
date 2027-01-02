CREATE TYPE "public"."auth_token_type" AS ENUM('access', 'refresh');--> statement-breakpoint
ALTER TABLE "auth"."refresh_tokens" RENAME TO "tokens";--> statement-breakpoint
ALTER TABLE "auth"."tokens" DROP CONSTRAINT "refresh_tokens_token_hash_unique";--> statement-breakpoint
ALTER TABLE "auth"."tokens" DROP CONSTRAINT "refresh_tokens_user_id_users_id_fk";
--> statement-breakpoint
DROP INDEX "auth"."refresh_tokens_user_id_idx";--> statement-breakpoint
ALTER TABLE "auth"."tokens" ADD COLUMN "type" "auth_token_type" NOT NULL;--> statement-breakpoint
ALTER TABLE "auth"."tokens" ADD CONSTRAINT "tokens_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "tokens_user_id_idx" ON "auth"."tokens" USING btree ("user_id");--> statement-breakpoint
ALTER TABLE "auth"."tokens" ADD CONSTRAINT "tokens_token_hash_unique" UNIQUE("token_hash");