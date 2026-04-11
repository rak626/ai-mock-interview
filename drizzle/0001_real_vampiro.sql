ALTER TABLE "ai-mock-interview_feedback" ADD COLUMN "status" varchar(20) DEFAULT 'pending';--> statement-breakpoint
ALTER TABLE "ai-mock-interview_feedback" ADD COLUMN "retryCount" integer DEFAULT 0;--> statement-breakpoint
ALTER TABLE "ai-mock-interview_feedback" ADD COLUMN "errorMessage" text;