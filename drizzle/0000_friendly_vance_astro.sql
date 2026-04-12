CREATE TABLE "ami_account" (
	"user_id" varchar(255) NOT NULL,
	"type" varchar(255) NOT NULL,
	"provider" varchar(255) NOT NULL,
	"provider_account_id" varchar(255) NOT NULL,
	"refresh_token" text,
	"access_token" text,
	"expires_at" integer,
	"token_type" varchar(255),
	"scope" varchar(255),
	"id_token" text,
	"session_state" varchar(255),
	CONSTRAINT "ami_account_provider_provider_account_id_pk" PRIMARY KEY("provider","provider_account_id")
);
--> statement-breakpoint
CREATE TABLE "ami_feedback" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"interview_id" varchar(255) NOT NULL,
	"status" varchar(20) DEFAULT 'pending',
	"retry_count" integer DEFAULT 0,
	"error_message" text,
	"overall_score" integer,
	"problem_understanding" integer,
	"approach_selection" integer,
	"code_quality" integer,
	"communication" integer,
	"edge_case_handling" integer,
	"time_complexity" integer,
	"strengths" jsonb,
	"weaknesses" jsonb,
	"missed_edge_cases" jsonb,
	"suggested_approach" text,
	"recommendations" jsonb,
	"ai_analysis" text,
	"created_at" timestamp with time zone NOT NULL,
	CONSTRAINT "ami_feedback_interview_id_unique" UNIQUE("interview_id")
);
--> statement-breakpoint
CREATE TABLE "ami_interview_question" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"interview_id" varchar(255) NOT NULL,
	"question_id" varchar(255) NOT NULL,
	"order" integer NOT NULL,
	"status" varchar(50) DEFAULT 'pending',
	"code" text,
	"is_correct" boolean,
	"started_at" timestamp with time zone,
	"completed_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "ami_interview" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"user_id" varchar(255) NOT NULL,
	"company" varchar(255) NOT NULL,
	"role" varchar(100) NOT NULL,
	"round" integer NOT NULL,
	"status" varchar(50) NOT NULL,
	"scheduled_at" timestamp with time zone,
	"started_at" timestamp with time zone,
	"ended_at" timestamp with time zone,
	"duration" integer,
	"exit_warning_count" integer DEFAULT 0,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "ami_message" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"interview_id" varchar(255) NOT NULL,
	"role" varchar(20) NOT NULL,
	"content" text NOT NULL,
	"timestamp" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ami_question" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"title" varchar(500) NOT NULL,
	"description" text NOT NULL,
	"interviewer_prompt" text,
	"difficulty" varchar(20) NOT NULL,
	"topic" varchar(100) NOT NULL,
	"constraints" text,
	"test_cases" jsonb,
	"starter_code" jsonb,
	"time_estimate" integer,
	"source_companies" jsonb,
	"created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ami_session" (
	"session_token" varchar(255) PRIMARY KEY NOT NULL,
	"user_id" varchar(255) NOT NULL,
	"expires" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ami_user" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"name" varchar(255),
	"email" varchar(255) NOT NULL,
	"email_verified" timestamp with time zone,
	"image" varchar(255),
	"password_hash" varchar(255),
	"role" varchar(20) DEFAULT 'candidate',
	"verification_token" varchar(255),
	"created_at" timestamp with time zone NOT NULL,
	CONSTRAINT "ami_user_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "ami_verification_token" (
	"identifier" varchar(255) NOT NULL,
	"token" varchar(255) NOT NULL,
	"expires" timestamp with time zone NOT NULL,
	CONSTRAINT "ami_verification_token_identifier_token_pk" PRIMARY KEY("identifier","token")
);
--> statement-breakpoint
ALTER TABLE "ami_account" ADD CONSTRAINT "ami_account_user_id_ami_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."ami_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ami_feedback" ADD CONSTRAINT "ami_feedback_interview_id_ami_interview_id_fk" FOREIGN KEY ("interview_id") REFERENCES "public"."ami_interview"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ami_interview_question" ADD CONSTRAINT "ami_interview_question_interview_id_ami_interview_id_fk" FOREIGN KEY ("interview_id") REFERENCES "public"."ami_interview"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ami_interview_question" ADD CONSTRAINT "ami_interview_question_question_id_ami_question_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."ami_question"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ami_interview" ADD CONSTRAINT "ami_interview_user_id_ami_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."ami_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ami_message" ADD CONSTRAINT "ami_message_interview_id_ami_interview_id_fk" FOREIGN KEY ("interview_id") REFERENCES "public"."ami_interview"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ami_session" ADD CONSTRAINT "ami_session_user_id_ami_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."ami_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "account_user_id_idx" ON "ami_account" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "feedback_interview_id_idx" ON "ami_feedback" USING btree ("interview_id");--> statement-breakpoint
CREATE INDEX "interview_questions_interview_id_idx" ON "ami_interview_question" USING btree ("interview_id");--> statement-breakpoint
CREATE INDEX "interview_questions_question_id_idx" ON "ami_interview_question" USING btree ("question_id");--> statement-breakpoint
CREATE INDEX "interviews_user_id_idx" ON "ami_interview" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "interviews_status_idx" ON "ami_interview" USING btree ("status");--> statement-breakpoint
CREATE INDEX "interviews_created_at_idx" ON "ami_interview" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "messages_interview_id_idx" ON "ami_message" USING btree ("interview_id");--> statement-breakpoint
CREATE INDEX "messages_timestamp_idx" ON "ami_message" USING btree ("timestamp");--> statement-breakpoint
CREATE INDEX "session_user_id_idx" ON "ami_session" USING btree ("user_id");