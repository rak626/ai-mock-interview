import { relations } from "drizzle-orm";
import { index, pgTableCreator, primaryKey } from "drizzle-orm/pg-core";
import { type AdapterAccount } from "next-auth/adapters";

export const createTable = pgTableCreator((name) => `ai-mock-interview_${name}`);

export const users = createTable("user", (d) => ({
  id: d
    .varchar({ length: 255 })
    .notNull()
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: d.varchar({ length: 255 }),
  email: d.varchar({ length: 255 }).notNull().unique(),
  emailVerified: d.timestamp({
    mode: "date",
    withTimezone: true,
  }),
  image: d.varchar({ length: 255 }),
  passwordHash: d.varchar({ length: 255 }),
  role: d.varchar({ length: 20 }).default("candidate"),
  verificationToken: d.varchar({ length: 255 }),
  createdAt: d
    .timestamp({ withTimezone: true })
    .$defaultFn(() => /* @__PURE__ */ new Date())
    .notNull(),
}));

export const usersRelations = relations(users, ({ many }) => ({
  accounts: many(accounts),
  interviews: many(interviews),
}));

export const accounts = createTable(
  "account",
  (d) => ({
    userId: d
      .varchar({ length: 255 })
      .notNull()
      .references(() => users.id),
    type: d.varchar({ length: 255 }).$type<AdapterAccount["type"]>().notNull(),
    provider: d.varchar({ length: 255 }).notNull(),
    providerAccountId: d.varchar({ length: 255 }).notNull(),
    refresh_token: d.text(),
    access_token: d.text(),
    expires_at: d.integer(),
    token_type: d.varchar({ length: 255 }),
    scope: d.varchar({ length: 255 }),
    id_token: d.text(),
    session_state: d.varchar({ length: 255 }),
  }),
  (t) => [
    primaryKey({ columns: [t.provider, t.providerAccountId] }),
    index("account_user_id_idx").on(t.userId),
  ]
);

export const accountsRelations = relations(accounts, ({ one }) => ({
  user: one(users, { fields: [accounts.userId], references: [users.id] }),
}));

export const sessions = createTable(
  "session",
  (d) => ({
    sessionToken: d.varchar({ length: 255 }).notNull().primaryKey(),
    userId: d
      .varchar({ length: 255 })
      .notNull()
      .references(() => users.id),
    expires: d.timestamp({ mode: "date", withTimezone: true }).notNull(),
  }),
  (t) => [index("session_user_id_idx").on(t.userId)]
);

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, { fields: [sessions.userId], references: [users.id] }),
}));

export const verificationTokens = createTable(
  "verification_token",
  (d) => ({
    identifier: d.varchar({ length: 255 }).notNull(),
    token: d.varchar({ length: 255 }).notNull(),
    expires: d.timestamp({ mode: "date", withTimezone: true }).notNull(),
  }),
  (t) => [primaryKey({ columns: [t.identifier, t.token] })]
);

export const interviews = createTable("interview", (d) => ({
  id: d.varchar({ length: 255 }).notNull().primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: d.varchar({ length: 255 }).notNull().references(() => users.id),
  company: d.varchar({ length: 255 }).notNull(),
  role: d.varchar({ length: 100 }).notNull(),
  round: d.integer().notNull(),
  status: d.varchar({ length: 50 }).notNull().$defaultFn(() => "scheduled"),
  scheduledAt: d.timestamp({ withTimezone: true }),
  startedAt: d.timestamp({ withTimezone: true }),
  endedAt: d.timestamp({ withTimezone: true }),
  duration: d.integer(),
  exitWarningCount: d.integer().default(0),
  createdAt: d.timestamp({ withTimezone: true }).$defaultFn(() => new Date()).notNull(),
  updatedAt: d.timestamp({ withTimezone: true }).$onUpdate(() => new Date()),
}));

export const interviewsRelations = relations(interviews, ({ one, many }) => ({
  user: one(users, { fields: [interviews.userId], references: [users.id] }),
  interviewQuestions: many(interviewQuestions),
  messages: many(messages),
  feedback: many(feedback),
}));

export const questions = createTable("question", (d) => ({
  id: d.varchar({ length: 255 }).notNull().primaryKey().$defaultFn(() => crypto.randomUUID()),
  title: d.varchar({ length: 500 }).notNull(),
  description: d.text().notNull(),
  difficulty: d.varchar({ length: 20 }).notNull(),
  topic: d.varchar({ length: 100 }).notNull(),
  constraints: d.text(),
  testCases: d.jsonb(),
  starterCode: d.jsonb(),
  timeEstimate: d.integer(),
  sourceCompanies: d.jsonb(),
  createdAt: d.timestamp({ withTimezone: true }).$defaultFn(() => new Date()).notNull(),
}));

export const interviewQuestions = createTable("interview_question", (d) => ({
  id: d.varchar({ length: 255 }).notNull().primaryKey().$defaultFn(() => crypto.randomUUID()),
  interviewId: d.varchar({ length: 255 }).notNull().references(() => interviews.id),
  questionId: d.varchar({ length: 255 }).notNull().references(() => questions.id),
  order: d.integer().notNull(),
  status: d.varchar({ length: 50 }).default("pending"),
  code: d.text(),
  isCorrect: d.boolean(),
  startedAt: d.timestamp({ withTimezone: true }),
  completedAt: d.timestamp({ withTimezone: true }),
}));

export const interviewQuestionsRelations = relations(interviewQuestions, ({ one }) => ({
  interview: one(interviews, { fields: [interviewQuestions.interviewId], references: [interviews.id] }),
  question: one(questions, { fields: [interviewQuestions.questionId], references: [questions.id] }),
}));

export const messages = createTable("message", (d) => ({
  id: d.varchar({ length: 255 }).notNull().primaryKey().$defaultFn(() => crypto.randomUUID()),
  interviewId: d.varchar({ length: 255 }).notNull().references(() => interviews.id),
  role: d.varchar({ length: 20 }).notNull(),
  content: d.text().notNull(),
  timestamp: d.timestamp({ withTimezone: true }).$defaultFn(() => new Date()).notNull(),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  interview: one(interviews, { fields: [messages.interviewId], references: [interviews.id] }),
}));

export const feedback = createTable("feedback", (d) => ({
  id: d.varchar({ length: 255 }).notNull().primaryKey().$defaultFn(() => crypto.randomUUID()),
  interviewId: d.varchar({ length: 255 }).notNull().references(() => interviews.id).unique(),
  status: d.varchar({ length: 20 }).default("pending"),
  retryCount: d.integer().default(0),
  errorMessage: d.text(),
  overallScore: d.integer(),
  problemUnderstanding: d.integer(),
  approachSelection: d.integer(),
  codeQuality: d.integer(),
  communication: d.integer(),
  edgeCaseHandling: d.integer(),
  timeComplexity: d.integer(),
  strengths: d.jsonb(),
  weaknesses: d.jsonb(),
  missedEdgeCases: d.jsonb(),
  suggestedApproach: d.text(),
  recommendations: d.jsonb(),
  aiAnalysis: d.text(),
  createdAt: d.timestamp({ withTimezone: true }).$defaultFn(() => new Date()).notNull(),
}));

export const feedbackRelations = relations(feedback, ({ one }) => ({
  interview: one(interviews, { fields: [feedback.interviewId], references: [interviews.id] }),
}));