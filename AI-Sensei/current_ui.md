# Current UI Analysis

## Overview
The current UI is a single-page application (`page.tsx`) built with Next.js and Tailwind CSS. It uses a dark, anime-inspired theme with gradients and glassmorphism effects. The application flow is state-based (`landing` -> `loading_story` -> `story` -> `loading_battle` -> `battle`).

## Components & Structure

### 1. Landing Page (`step === 'landing'`)
*   **Header:**
    *   Logo: "ANIME TUTOR AI" with Zap icon.
    *   Stats: Level bar (progress bar) and XP counter (Trophy icon).
*   **Hero Section:**
    *   Title: "LEARN LIKE A PROTAGONIST" (Large, gradient text).
    *   Subtitle: Description of the app.
*   **Mentor Selection:**
    *   Row of 4 cards (Sensei Aiko, Blaze, Mizu, Shiro).
    *   Selected state: White border, scale up.
    *   Unselected state: Transparent/Dark background.
*   **Search Bar:**
    *   Large input field with "GO" button.
    *   "Glow" effect behind the container.
*   **Feature Grid:**
    *   3 cards (Story Mode, Boss Battles, Level Up) explaining features.

### 2. Story Mode (`step === 'story'`)
*   **Component:** `<StoryMode />`
*   **Layout:** Centered card container (`max-w-2xl`).
*   **Elements:**
    *   **Header:** Avatar + Character Name + "Story Mode" label.
    *   **Image:** `aspect-video` container with the generated anime scene.
    *   **Narrative:** Text block with purple border.
    *   **Dialogue:** Character avatar + speech bubble with audio replay button.
    *   **Action:** "Start Boss Battle" button (Gradient).

### 3. Boss Battle (`step === 'battle'`)
*   **Component:** `<BossBattle />`
*   **Layout:** Centered card container (`max-w-3xl`).
*   **Elements:**
    *   **Boss Visual:** Circular boss image (pulsing red border) + Health Bar.
    *   **Stats:** Phase counter + XP display.
    *   **Question:** Large text.
    *   **Options:** Grid of buttons.
    *   **Victory Screen:** Modal-like overlay with "Victory!", XP gain, and "Continue" button.

### 4. Chat Overlay
*   **Component:** `<ChatOverlay />`
*   **State:** Fixed position (bottom-right).
*   **Collapsed:** Floating Action Button (Gradient circle with icon).
*   **Expanded:** Chat window (Glassmorphism, 300px-400px width).

## Visual Style
*   **Colors:** Dark blue/black background (`bg-[#0a0a1f]`), Purple/Pink/Blue gradients.
*   **Typography:** Sans-serif (Inter/System default).
*   **Effects:** Blur (`backdrop-blur`), Glows (`shadow-purple-500/20`), Animations (Framer Motion).

## Issues / Limitations
*   **Image Size:** Story and Boss images are constrained within small containers (`max-w-2xl` or `w-48`). They don't feel "immersive".
*   **Layout:** Everything is centered in a single column. It feels like a mobile app stretched to desktop.
*   **Navigation:** No real navigation; it's a linear flow.
*   **Auth:** No user authentication or profile management.
