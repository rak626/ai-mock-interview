# Product Requirements Document (PRD)

## 1. Product Overview

**Product Name:** AI Mock Interview Platform for DSA / SDE Preparation  
**Document Purpose:** This document defines the business problem, product goals, scope, user journeys, and functional requirements so that a Business Analyst can validate, refine, and convert it into a technical specification for the development team.

### 1.1 Problem Statement
Many software engineering candidates prepare for interviews by solving large numbers of DSA problems, but they often fail to:
- explain their thinking clearly,
- handle follow-up questions,
- choose the optimal approach under interview pressure,
- communicate code design and trade-offs,
- identify mistakes in their problem-solving process.

Current learning platforms focus mostly on practice and correctness. They do not simulate a realistic interviewer well enough, and they do not provide high-quality, structured feedback on interview readiness.

### 1.2 Product Vision
Build an AI-powered interview practice platform that simulates a real SDE interviewer and evaluates a candidate’s problem-solving, communication, coding, and interview behavior.

### 1.3 Product Goal
Help candidates prepare for software engineering interviews through realistic mock interviews, adaptive questioning, and actionable feedback.

### 1.4 Success Criteria
The product will be considered successful if it achieves:
- high session completion rate,
- repeat usage by candidates,
- measurable improvement in interview performance indicators,
- conversion from free to paid plans,
- positive feedback on interview realism and feedback quality.

---

## 2. Product Scope

### 2.1 In Scope
- AI-driven mock interview sessions for DSA / coding interviews
- Question bank with categorized coding problems
- Adaptive interviewer behavior based on user performance
- Code editor for solving problems
- Automated feedback after each interview
- Session history and performance analytics
- User authentication and profile management
- Free and paid subscription plans

### 2.2 Out of Scope for MVP
- Full video emotion analysis
- Human interviewer marketplace
- System design interviews
- Behavioral interviews as the primary use case
- Resume builder
- Job application tracking
- Mobile app for first release
- Offline mode

### 2.3 Future Scope
- Voice-based interviews
- Video-based interviews
- System design mock interviews
- Behavioral interview module
- Company-specific interview packs
- College / institutional dashboards
- Interview recommendation engine based on performance history

---

## 3. Target Users

### 3.1 Primary Users
- Final-year engineering students
- Job seekers preparing for SDE interviews
- Working professionals switching roles
- Candidates preparing for product-based company interviews

### 3.2 Secondary Users
- Coding bootcamps
- Placement cells
- Coaching institutes
- Hiring teams who want internal practice tools

---

## 4. Personas

### Persona 1: Final-Year Student
- Wants structured DSA interview practice
- Needs feedback on weak topics
- Has limited access to interview-like practice

### Persona 2: Working Professional
- Wants to switch companies
- Needs interview simulation under time pressure
- Wants targeted practice on weak topics

### Persona 3: Placement Coach / Trainer
- Wants to monitor student performance
- Needs dashboards and analytics
- Wants standardized mock sessions

---

## 5. Product Principles

- The platform must feel like a real interview, not a quiz app.
- Feedback must be specific, structured, and actionable.
- The product should adapt to the user’s skill level.
- The system should evaluate both solution quality and communication quality.
- The user should always understand why a score was assigned.

---

## 6. Core User Journey

### 6.1 First-Time User Journey
1. User signs up.
2. User selects interview goal such as beginner, intermediate, or company-prep mode.
3. User chooses a topic or allows the system to recommend one.
4. AI interviewer introduces the question in interview style.
5. User explains the approach.
6. User writes code in the editor.
7. User runs test cases.
8. AI asks follow-up questions based on the response.
9. AI evaluates the session.
10. User receives a scorecard and improvement suggestions.

### 6.2 Repeat User Journey
1. User opens previous session history.
2. System recommends a new topic based on weak areas.
3. User starts a new mock interview.
4. User receives comparative progress insights after completion.

---

## 7. Functional Requirements

## 7.1 Authentication and User Account
- Users must be able to sign up using email or phone.
- Users must be able to log in and log out securely.
- Users must be able to reset passwords.
- Users must have a profile containing skill level, target companies, and preferred topics.

### Acceptance Criteria
- A user can create and access an account successfully.
- User data persists securely across sessions.

---

## 7.2 Question Bank Management
- The platform must store a curated bank of DSA questions.
- Each question must have metadata such as:
  - topic,
  - difficulty,
  - pattern,
  - time estimate,
  - constraints,
  - related follow-up questions.
- Questions must be searchable and filterable.
- Questions may be tagged by company style or interview theme.

### Acceptance Criteria
- Admin can add, edit, archive, and tag questions.
- System can retrieve questions by filters.

---

## 7.3 AI Interview Session Engine
- The AI must present the problem in an interviewer-like tone.
- The AI must ask one question at a time.
- The AI must respond to the user’s answers and adapt the session flow.
- The AI must ask follow-up questions when appropriate.
- The AI must be able to nudge the user when they are stuck.
- The AI must maintain context across the session.

### Acceptance Criteria
- Interview flow feels conversational and realistic.
- AI does not reveal the complete answer too early.
- AI can continue a session without losing context.

---

## 7.4 Code Editor and Submission
- Users must be able to write code in an in-browser editor.
- The editor should support syntax highlighting.
- Users must be able to choose a programming language.
- Users must be able to run code against test cases.
- The system must capture code submissions and revisions.

### Acceptance Criteria
- Code can be entered, edited, and submitted successfully.
- Test case results are visible to the user.

---

## 7.5 Evaluation Engine
The system must evaluate the candidate on multiple dimensions:
- problem understanding,
- approach selection,
- correctness,
- code quality,
- communication,
- edge-case handling,
- time complexity awareness,
- interview behavior.

### Output Requirements
The evaluation should include:
- overall score,
- dimension-wise score,
- strengths,
- weaknesses,
- missed edge cases,
- suggested better approach,
- recommended next steps.

### Acceptance Criteria
- Every session produces a structured feedback report.
- The report is understandable without technical ambiguity.

---

## 7.6 Performance Dashboard
- Users must see past interview sessions.
- Users must see scores over time.
- Users must see topic-wise weak areas.
- Users must see improvement trends.
- Users must be able to revisit previous feedback.

### Acceptance Criteria
- Historical data is available and organized by session.
- Trends are visible to the user.

---

## 7.7 Subscription and Payment
- The platform must support free and paid plans.
- Users must be able to upgrade or downgrade plans.
- Payment status must control access to premium features.
- The system should support recurring billing.

### Acceptance Criteria
- Feature access changes correctly based on plan.
- Payment success and failure are handled properly.

---

## 7.8 Admin Panel
- Admin must manage question bank.
- Admin must review platform usage.
- Admin must manage users and subscriptions.
- Admin must monitor system health and content quality.

### Acceptance Criteria
- Admin actions are restricted to authorized users.
- Admin can change content without developer intervention.

---

## 8. Non-Functional Requirements

### 8.1 Performance
- Interview response latency should be low enough to feel real-time.
- Session start time should be fast.
- Code execution should return results quickly.

### 8.2 Scalability
- The system must support growth in users, sessions, and questions.
- The platform should be designed for incremental expansion.

### 8.3 Security
- User data must be stored securely.
- Authentication must be protected.
- Code execution must run in a sandboxed environment.
- Sensitive data must not be exposed in logs.

### 8.4 Reliability
- Session data must not be lost if the app is refreshed.
- The system should recover gracefully from AI or execution errors.

### 8.5 Usability
- The interface must be simple and interview-focused.
- Feedback should be easy to understand.
- The user flow should require minimal clicks.

### 8.6 Maintainability
- The system should support updates to prompts, question bank, and scoring rules without major refactoring.

---

## 9. AI Behavior Requirements

### 9.1 Interview Persona
The AI should behave like a professional SDE interviewer:
- direct,
- structured,
- slightly challenging,
- not overly friendly,
- focused on reasoning and correctness.

### 9.2 Interview Logic
- Start with a clear problem statement.
- Ask the candidate to explain the approach before coding.
- Ask follow-up questions during and after solving.
- Penalize shallow or memorized answers.
- Reward structured thinking.

### 9.3 Feedback Logic
The AI feedback must mention:
- whether the solution was correct,
- whether it was optimal,
- what was missed,
- where communication was weak,
- what should be improved next time.

---

## 10. Data Requirements

### 10.1 Core Entities
- User
- Question
- Session
- Submission
- Feedback Report
- Subscription Plan
- Topic Tag
- Performance Metric

### 10.2 Required Data Captured Per Session
- user ID
- question ID
- start and end time
- code submissions
- language used
- AI prompts generated
- AI responses
- final score
- feedback report

---

## 11. Reporting and Analytics

The platform should generate the following analytics:
- total sessions completed
- average score per user
- topic-wise performance
- time spent per question
- success rate by difficulty level
- conversion from free to paid plans
- repeat usage rate

---

## 12. MVP Definition

### MVP Includes
- user login/signup
- question bank with tagging
- AI mock interview flow
- code editor and submission
- basic feedback report
- session history
- simple subscription handling

### MVP Excludes
- voice analysis
- video analysis
- advanced analytics dashboard
- human interviewer marketplace
- multi-language support beyond primary coding languages

---

## 13. Risks and Constraints

### 13.1 Product Risks
- Users may compare the platform with LeetCode and ChatGPT.
- Feedback may feel generic if AI prompts are weak.
- Poor interview realism may reduce retention.

### 13.2 Technical Risks
- AI latency may affect the interview experience.
- Code execution sandbox may introduce security complexity.
- Scoring quality may vary if evaluation logic is not well designed.

### 13.3 Business Risks
- Users may not pay unless the feedback is clearly better than free alternatives.
- The product may be seen as a feature rather than a standalone platform.

---

## 14. Key Metrics

- New user signup rate
- Interview completion rate
- Repeat session rate
- Free to paid conversion rate
- Monthly active users
- Average session score improvement
- User satisfaction score
- Subscription churn rate

---

## 15. Open Questions for BA Review

1. Which user segment should be the primary launch target?
2. What is the minimum acceptable feedback quality for MVP?
3. Should the first release focus only on DSA or include system design later?
4. Which pricing model is most suitable for India at launch?
5. What data should be stored permanently versus session-only?
6. Should company-specific interview modes be part of MVP or Phase 2?

---

## 16. Suggested Phase Plan

### Phase 1
- DSA mock interview with text and code input
- Basic AI feedback
- Session history
- Subscription support

### Phase 2
- Voice interview support
- Better adaptive questioning
- Deep analytics
- Company-specific modes

### Phase 3
- Video analysis
- Behavioral interview module
- Institutional dashboards
- Personalized learning paths

---

## 17. Final Product Statement

This platform is intended to become an AI interview preparation system that helps candidates practice like they are in a real product-company interview, receive structured feedback, and improve continuously through repeated adaptive mock interviews.

