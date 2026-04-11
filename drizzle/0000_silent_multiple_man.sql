CREATE TABLE "ai-mock-interview_account" (
	"userId" varchar(255) NOT NULL,
	"type" varchar(255) NOT NULL,
	"provider" varchar(255) NOT NULL,
	"providerAccountId" varchar(255) NOT NULL,
	"refresh_token" text,
	"access_token" text,
	"expires_at" integer,
	"token_type" varchar(255),
	"scope" varchar(255),
	"id_token" text,
	"session_state" varchar(255),
	CONSTRAINT "ai-mock-interview_account_provider_providerAccountId_pk" PRIMARY KEY("provider","providerAccountId")
);
--> statement-breakpoint
CREATE TABLE "ai-mock-interview_feedback" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"interviewId" varchar(255) NOT NULL,
	"overallScore" integer,
	"problemUnderstanding" integer,
	"approachSelection" integer,
	"codeQuality" integer,
	"communication" integer,
	"edgeCaseHandling" integer,
	"timeComplexity" integer,
	"strengths" jsonb,
	"weaknesses" jsonb,
	"missedEdgeCases" jsonb,
	"suggestedApproach" text,
	"recommendations" jsonb,
	"aiAnalysis" text,
	"createdAt" timestamp with time zone NOT NULL,
	CONSTRAINT "ai-mock-interview_feedback_interviewId_unique" UNIQUE("interviewId")
);
--> statement-breakpoint
CREATE TABLE "ai-mock-interview_interview_question" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"interviewId" varchar(255) NOT NULL,
	"questionId" varchar(255) NOT NULL,
	"order" integer NOT NULL,
	"status" varchar(50) DEFAULT 'pending',
	"code" text,
	"isCorrect" boolean,
	"startedAt" timestamp with time zone,
	"completedAt" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "ai-mock-interview_interview" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"userId" varchar(255) NOT NULL,
	"company" varchar(255) NOT NULL,
	"role" varchar(100) NOT NULL,
	"round" integer NOT NULL,
	"status" varchar(50) NOT NULL,
	"scheduledAt" timestamp with time zone,
	"startedAt" timestamp with time zone,
	"endedAt" timestamp with time zone,
	"duration" integer,
	"exitWarningCount" integer DEFAULT 0,
	"createdAt" timestamp with time zone NOT NULL,
	"updatedAt" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "ai-mock-interview_message" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"interviewId" varchar(255) NOT NULL,
	"role" varchar(20) NOT NULL,
	"content" text NOT NULL,
	"timestamp" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ai-mock-interview_question" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"title" varchar(500) NOT NULL,
	"description" text NOT NULL,
	"difficulty" varchar(20) NOT NULL,
	"topic" varchar(100) NOT NULL,
	"constraints" text,
	"testCases" jsonb,
	"starterCode" jsonb,
	"timeEstimate" integer,
	"sourceCompanies" jsonb,
	"createdAt" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ai-mock-interview_session" (
	"sessionToken" varchar(255) PRIMARY KEY NOT NULL,
	"userId" varchar(255) NOT NULL,
	"expires" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ai-mock-interview_user" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"name" varchar(255),
	"email" varchar(255) NOT NULL,
	"emailVerified" timestamp with time zone,
	"image" varchar(255),
	"passwordHash" varchar(255),
	"role" varchar(20) DEFAULT 'candidate',
	"verificationToken" varchar(255),
	"createdAt" timestamp with time zone NOT NULL,
	CONSTRAINT "ai-mock-interview_user_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "ai-mock-interview_verification_token" (
	"identifier" varchar(255) NOT NULL,
	"token" varchar(255) NOT NULL,
	"expires" timestamp with time zone NOT NULL,
	CONSTRAINT "ai-mock-interview_verification_token_identifier_token_pk" PRIMARY KEY("identifier","token")
);
--> statement-breakpoint
ALTER TABLE "ai-mock-interview_account" ADD CONSTRAINT "ai-mock-interview_account_userId_ai-mock-interview_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."ai-mock-interview_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai-mock-interview_feedback" ADD CONSTRAINT "ai-mock-interview_feedback_interviewId_ai-mock-interview_interview_id_fk" FOREIGN KEY ("interviewId") REFERENCES "public"."ai-mock-interview_interview"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai-mock-interview_interview_question" ADD CONSTRAINT "ai-mock-interview_interview_question_interviewId_ai-mock-interview_interview_id_fk" FOREIGN KEY ("interviewId") REFERENCES "public"."ai-mock-interview_interview"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai-mock-interview_interview_question" ADD CONSTRAINT "ai-mock-interview_interview_question_questionId_ai-mock-interview_question_id_fk" FOREIGN KEY ("questionId") REFERENCES "public"."ai-mock-interview_question"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai-mock-interview_interview" ADD CONSTRAINT "ai-mock-interview_interview_userId_ai-mock-interview_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."ai-mock-interview_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai-mock-interview_message" ADD CONSTRAINT "ai-mock-interview_message_interviewId_ai-mock-interview_interview_id_fk" FOREIGN KEY ("interviewId") REFERENCES "public"."ai-mock-interview_interview"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai-mock-interview_session" ADD CONSTRAINT "ai-mock-interview_session_userId_ai-mock-interview_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."ai-mock-interview_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "account_user_id_idx" ON "ai-mock-interview_account" USING btree ("userId");--> statement-breakpoint
CREATE INDEX "session_user_id_idx" ON "ai-mock-interview_session" USING btree ("userId");