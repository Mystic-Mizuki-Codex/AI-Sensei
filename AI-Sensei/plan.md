# Plan: AI Gamified Learning Platform (Anime Style)

## Objective
Build a gamified learning platform where AI anime characters teach topics through stories and quizzes.

## Deliverables
- **Frontend**: Next.js app with Anime UI (Tailwind + Framer Motion).
- **Backend**: FastAPI server for Story & Quiz generation.
- **AI Integration**: Google Gemini API for content generation (chosen for best free tier).

## Acceptance Criteria
- User can select a topic.
- AI generates a story explaining the topic.
- AI generates a quiz (Boss Battle).
- User gets XP for correct answers.

## Tech Stack
- **Frontend**: Next.js, Tailwind CSS, Lucide React, Framer Motion.
- **Backend**: Python, FastAPI, Google Generative AI (Gemini).

## Implementation Steps
- [ ] **Step 1**: Project Initialization (Frontend & Backend).
- [ ] **Step 2**: Backend - Setup FastAPI & Gemini Client.
- [ ] **Step 3**: Backend - Create Story Generation Endpoint.
- [ ] **Step 4**: Backend - Create Quiz Generation Endpoint.
- [ ] **Step 5**: Frontend - Setup UI & Landing Page.
- [ ] **Step 6**: Frontend - Integrate Story Mode.
- [ ] **Step 7**: Frontend - Integrate Boss Battle.

## Manual QA / Verification Steps
- **Backend**: Test endpoints via Swagger UI (`/docs`).
- **Frontend**: Verify UI responsiveness and API integration.
