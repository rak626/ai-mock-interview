import {relations} from "drizzle-orm";
import {index, pgTableCreator, primaryKey} from "drizzle-orm/pg-core";
import {type AdapterAccount} from "next-auth/adapters";

export const createTable = pgTableCreator((name) => `ami_${name}`);

export const users = createTable("user", (d) => ({
    id: d
        .varchar({length: 255})
        .notNull()
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    name: d.varchar({length: 255}),
    email: d.varchar({length: 255}).notNull().unique(),
    email_verified: d.timestamp({
        mode: "date",
        withTimezone: true,
    }),
    image: d.varchar({length: 255}),
    password_hash: d.varchar({length: 255}),
    role: d.varchar({length: 20}).default("candidate"),
    verification_token: d.varchar({length: 255}),
    created_at: d
        .timestamp({withTimezone: true})
        .$defaultFn(() => /* @__PURE__ */ new Date())
        .notNull(),
}));

export const usersRelations = relations(users, ({many}) => ({
    accounts: many(accounts),
    interviews: many(interviews),
}));

export const accounts = createTable(
    "account",
    (d) => ({
        user_id: d
            .varchar({length: 255})
            .notNull()
            .references(() => users.id),
        type: d.varchar({length: 255}).$type<AdapterAccount["type"]>().notNull(),
        provider: d.varchar({length: 255}).notNull(),
        provider_account_id: d.varchar({length: 255}).notNull(),
        refresh_token: d.text(),
        access_token: d.text(),
        expires_at: d.integer(),
        token_type: d.varchar({length: 255}),
        scope: d.varchar({length: 255}),
        id_token: d.text(),
        session_state: d.varchar({length: 255}),
    }),
    (t) => [
        primaryKey({columns: [t.provider, t.provider_account_id]}),
        index("account_user_id_idx").on(t.user_id),
    ]
);

export const accountsRelations = relations(accounts, ({one}) => ({
    user: one(users, {fields: [accounts.user_id], references: [users.id]}),
}));

export const sessions = createTable(
    "session",
    (d) => ({
        session_token: d.varchar({length: 255}).notNull().primaryKey(),
        user_id: d
            .varchar({length: 255})
            .notNull()
            .references(() => users.id),
        expires: d.timestamp({mode: "date", withTimezone: true}).notNull(),
    }),
    (t) => [index("session_user_id_idx").on(t.user_id)]
);

export const sessionsRelations = relations(sessions, ({one}) => ({
    user: one(users, {fields: [sessions.user_id], references: [users.id]}),
}));

export const verificationTokens = createTable(
    "verification_token",
    (d) => ({
        identifier: d.varchar({length: 255}).notNull(),
        token: d.varchar({length: 255}).notNull(),
        expires: d.timestamp({mode: "date", withTimezone: true}).notNull(),
    }),
    (t) => [primaryKey({columns: [t.identifier, t.token]})]
);

export const interviews = createTable(
    "interview",
    (d) => ({
        id: d.varchar({length: 255}).notNull().primaryKey().$defaultFn(() => crypto.randomUUID()),
        user_id: d.varchar({length: 255}).notNull().references(() => users.id),
        company: d.varchar({length: 255}).notNull(),
        role: d.varchar({length: 100}).notNull(),
        round: d.integer().notNull(),
        status: d.varchar({length: 50}).notNull().$defaultFn(() => "scheduled"),
        scheduled_at: d.timestamp({withTimezone: true}),
        started_at: d.timestamp({withTimezone: true}),
        ended_at: d.timestamp({withTimezone: true}),
        duration: d.integer(),
        exit_warning_count: d.integer().default(0),
        created_at: d.timestamp({withTimezone: true}).$defaultFn(() => new Date()).notNull(),
        updated_at: d.timestamp({withTimezone: true}).$onUpdate(() => new Date()),
    }),
    (t) => [
        index("interviews_user_id_idx").on(t.user_id),
        index("interviews_status_idx").on(t.status),
        index("interviews_created_at_idx").on(t.created_at),
    ]
);

export const interviewsRelations = relations(interviews, ({one, many}) => ({
    user: one(users, {fields: [interviews.user_id], references: [users.id]}),
    interviewQuestions: many(interviewQuestions),
    messages: many(messages),
    feedback: many(feedback),
}));

export const questions = createTable("question", (d) => ({
    id: d.varchar({length: 255}).notNull().primaryKey().$defaultFn(() => crypto.randomUUID()),
    title: d.varchar({length: 500}).notNull(),
    description: d.text().notNull(),
    interviewer_prompt: d.text(),
    difficulty: d.varchar({length: 20}).notNull(),
    topic: d.varchar({length: 100}).notNull(),
    constraints: d.text(),
    test_cases: d.jsonb(),
    starter_code: d.jsonb(),
    time_estimate: d.integer(),
    source_companies: d.jsonb(),
    created_at: d.timestamp({withTimezone: true}).$defaultFn(() => new Date()).notNull(),
}));

export const questionsRelations = relations(questions, ({many}) => ({
    interviewQuestions: many(interviewQuestions),
}));

export const interviewQuestions = createTable(
    "interview_question",
    (d) => ({
        id: d.varchar({length: 255}).notNull().primaryKey().$defaultFn(() => crypto.randomUUID()),
        interview_id: d.varchar({length: 255}).notNull().references(() => interviews.id),
        question_id: d.varchar({length: 255}).notNull().references(() => questions.id),
        order: d.integer().notNull(),
        status: d.varchar({length: 50}).default("pending"),
        code: d.text(),
        is_correct: d.boolean(),
        started_at: d.timestamp({withTimezone: true}),
        completed_at: d.timestamp({withTimezone: true}),
    }),
    (t) => [
        index("interview_questions_interview_id_idx").on(t.interview_id),
        index("interview_questions_question_id_idx").on(t.question_id),
    ]
);

export const interviewQuestionsRelations = relations(interviewQuestions, ({one}) => ({
    interview: one(interviews, {fields: [interviewQuestions.interview_id], references: [interviews.id]}),
    question: one(questions, {fields: [interviewQuestions.question_id], references: [questions.id]}),
}));

export const messages = createTable(
    "message",
    (d) => ({
        id: d.varchar({length: 255}).notNull().primaryKey().$defaultFn(() => crypto.randomUUID()),
        interview_id: d.varchar({length: 255}).notNull().references(() => interviews.id),
        role: d.varchar({length: 20}).notNull(),
        content: d.text().notNull(),
        timestamp: d.timestamp({withTimezone: true}).$defaultFn(() => new Date()).notNull(),
    }),
    (t) => [
        index("messages_interview_id_idx").on(t.interview_id),
        index("messages_timestamp_idx").on(t.timestamp),
    ]
);

export const messagesRelations = relations(messages, ({one}) => ({
    interview: one(interviews, {fields: [messages.interview_id], references: [interviews.id]}),
}));

export const feedback = createTable(
    "feedback",
    (d) => ({
        id: d.varchar({length: 255}).notNull().primaryKey().$defaultFn(() => crypto.randomUUID()),
        interview_id: d.varchar({length: 255}).notNull().references(() => interviews.id).unique(),
        status: d.varchar({length: 20}).default("pending"),
        retry_count: d.integer().default(0),
        error_message: d.text(),
        overall_score: d.integer(),
        problem_understanding: d.integer(),
        approach_selection: d.integer(),
        code_quality: d.integer(),
        communication: d.integer(),
        edge_case_handling: d.integer(),
        time_complexity: d.integer(),
        strengths: d.jsonb(),
        weaknesses: d.jsonb(),
        missed_edge_cases: d.jsonb(),
        suggested_approach: d.text(),
        recommendations: d.jsonb(),
        ai_analysis: d.text(),
        created_at: d.timestamp({withTimezone: true}).$defaultFn(() => new Date()).notNull(),
    }),
    (t) => [index("feedback_interview_id_idx").on(t.interview_id)]
);

export const feedbackRelations = relations(feedback, ({one}) => ({
    interview: one(interviews, {fields: [feedback.interview_id], references: [interviews.id]}),
}));
