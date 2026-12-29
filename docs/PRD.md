# Product Requirements Document (PRD): TypeSeekho

**Document status:** Draft
**Product type:** Browser-based typing education and practice platform
**Reference:** https://typekaro.websyro.com/learn

## 1. Product Overview

### 1.1 Product vision

Build a modern, interactive typing platform that helps people learn touch typing, develop correct finger-placement habits, improve speed and accuracy, and understand their progress through guided lessons, personalized practice, typing games, and timed tests.

### 1.2 Problem statement

Many people type with incorrect finger placement, look down at the keyboard, and struggle to improve consistently. Tools that focus mainly on speed may not provide enough structured instruction, targeted practice, engaging learning activities, or useful progress feedback.

TypeSeekho addresses these needs through a progressive curriculum, visual finger guidance, personalized drills, gamification, and performance tracking.

### 1.3 Product summary

The product has six main areas:

- **Home:** Overview of learning progress and recommended next activity.
- **Learn:** A structured, progressive 10-lesson typing course.
- **Practice:** Open drills organized by keyboard row, hand, words, and sentences.
- **Play:** Typing games that build reaction time, accuracy, and typing flow.
- **Test:** Timed typing assessments with speed and accuracy results.
- **Progress:** Statistics, history, achievements, and weak-key recommendations.

## 2. Target Users

- Beginners learning touch typing for the first time.
- School and college students who type assignments and notes.
- Competitive-exam aspirants preparing for typing assessments.
- Programmers and professionals who type frequently.
- Job seekers preparing for typing tests.
- Existing typists who want to improve speed, accuracy, or consistency.

## 3. Goals and Non-Goals

### 3.1 Goals

1. Teach correct finger placement and touch-typing habits.
2. Help users improve accuracy before prioritizing speed.
3. Identify weak keys and recommend relevant practice.
4. Make regular practice engaging through games and achievements.
5. Track progress across lessons, drills, games, and tests.
6. Offer a responsive, accessible, privacy-conscious experience.

### 3.2 Non-goals for the MVP

- Social networking or chat.
- Competitive public leaderboards.
- Native mobile applications.
- Paid subscriptions or complex monetization.
- AI-generated lessons or unrestricted custom course creation.
- Recording the actual text users type for analytics.

## 4. Core Functional Requirements

### 4.1 Home dashboard

The home page should show:

- Lessons completed out of 10.
- Latest and best typing test results.
- Number of tests taken.
- Current weak keys.
- Recommended next lesson or practice activity.
- Quick links to Learn, Practice, Play, Test, and Progress.

**Acceptance criteria**

- Dashboard values update after activities are completed.
- New users see a clear starting action.
- The dashboard provides useful empty states when no activity has been completed.

### 4.2 Structured typing lessons

Provide 10 lessons in this order:

1. **Meet the keyboard:** Introduce the keyboard and finger assignments for A, S, D, F, J, K, L, and semicolon. Allow exploration without a score.
2. **Home row:** Learn the eight home-row keys and return-to-home-position habit.
3. **Left hand:** Practice the left-hand columns across the keyboard rows.
4. **Right hand:** Practice the right-hand columns across the keyboard rows.
5. **Top row:** Learn reaches to Q, W, E, R, T, Y, U, I, O, and P.
6. **Bottom row:** Learn reaches to Z, X, C, V, B, N, and M.
7. **Whole alphabet:** Combine all letter rows.
8. **Numbers:** Practice the number row.
9. **Capitals and Shift:** Practice capitalization and using the opposite hand for Shift.
10. **Real sentences:** Type sentences using capitalization and punctuation.

Requirements:

- Display lesson instructions and relevant keys.
- Use consistent colors to indicate which finger should press each key.
- Show the target text, current position, and immediate typing feedback.
- Unlock lessons sequentially after the previous lesson is passed.
- Persist lesson completion and best result.
- Keep the first introductory lesson exploratory and unscored.

**Star thresholds:** Award one star at 70% accuracy, two stars at 85%, and three stars at 95%. Thresholds should be configurable. Lesson-specific passing requirements must be clearly displayed; the default for scored lessons is 85% unless a lesson specifies otherwise.

**Acceptance criteria**

- Users cannot access locked lessons through normal navigation.
- Passing a lesson unlocks the next lesson.
- Star awards match the configured accuracy thresholds.
- Refreshing the page does not erase saved progress.

### 4.3 Personalized practice

Provide drills for:

- Home row.
- Top row.
- Bottom row.
- Number row.
- Left hand.
- Right hand.
- Common words.
- Full sentences with punctuation and capitalization.

Requirements:

- Practice should be available without lesson-unlocking restrictions.
- Show the keys covered by each drill.
- Provide immediate feedback and a completion summary.
- Use recorded performance from lessons, drills, games, and tests to identify weak keys.
- Recommend drills that include weak keys and related home-row keys.
- Allow users to repeat a drill.

**Acceptance criteria**

- Each practice category launches the correct drill.
- Weak-key recommendations update as new performance data is recorded.
- Users can practise freely without altering lesson-unlock rules.

### 4.4 Typing games

**Game A — Catch the Letter**

- Letters fall toward the bottom of the screen.
- The user presses the matching key before the letter reaches the ground.
- Track score, accuracy, streak, and level.
- Increase difficulty gradually.
- Include a challenge mode and unlocked levels.

**Game B — Rocket Typing**

- Correctly typed letters and words power a rocket through stages.
- Start with a small set of home-row keys and introduce more complex content over time.
- Track stage, score, accuracy, and progress.

Both games must:

- Reward accuracy as well as speed.
- Send key-level performance data to the weak-key system.
- Provide clear instructions, pause/restart controls, and end-of-game summaries.
- Support keyboard-first interaction.

### 4.5 Typing tests

Requirements:

- Offer timed typing tests with configurable durations and difficulty levels.
- Display a prompt and clearly indicate the current typing position.
- Calculate words per minute (WPM), accuracy, correct characters, incorrect characters, and missed characters.
- Show a result summary at completion.
- Save history and personal bests.
- Avoid recording typed content beyond what is needed to calculate the session result.

**Suggested metric definitions**

- **Gross WPM:** total characters typed divided by 5, divided by elapsed minutes.
- **Accuracy:** correct character entries divided by total character entries, multiplied by 100. The implementation must define how corrections and backspaces are handled and apply that rule consistently.
- **Net WPM:** gross WPM adjusted for errors, if included. Document the chosen formula in the interface or help page.

### 4.6 Progress and analytics

Provide sections for:

- Overview.
- Learning progress.
- Game performance.
- Typing-test history.
- Achievements.
- Weak-key analysis.
- User data management.

Display:

- Lessons completed and stars earned.
- Typing speed and accuracy trends.
- Test history and personal bests.
- Game scores, streaks, and levels.
- Keys needing attention and their observed accuracy.
- Recommended next activity.

**Acceptance criteria**

- Progress summaries reflect saved activity records.
- Empty states explain how to start collecting progress.
- Users can inspect and delete stored progress.

### 4.7 Finger guide and keyboard visualization

- Display an interactive keyboard.
- Assign each key a finger and consistent visual color.
- Explain home position and proper finger assignments.
- Show the appropriate finger when a key is highlighted.
- Ensure finger assignments remain consistent across lessons, practice, and games.

### 4.8 Privacy and data controls

- Store progress locally in the browser by default.
- Offer optional account-based synchronization if accounts are implemented.
- Explain what information is stored and why.
- Never collect actual typed text for product analytics.
- Provide controls to clear locally stored progress.
- If accounts are added, provide account-data export and deletion flows.
- Make optional usage analytics transparent and consent-based.

## 5. User Stories and Acceptance Criteria

1. **As a beginner,** I want guided lessons so that I can learn the correct finger for each key.
   **Acceptance:** Lessons display the target keys, finger guidance, and clear instructions.

2. **As a learner,** I want lessons to unlock progressively so that I can build skills in a sensible order.
   **Acceptance:** Completing a lesson unlocks the next lesson and the state persists.

3. **As a user,** I want focused practice drills so that I can improve specific rows or hands.
   **Acceptance:** Every drill starts with the correct key set and returns a result summary.

4. **As a learner,** I want weak-key recommendations so that I can focus on the keys I struggle with.
   **Acceptance:** Recommendations are based on recorded key-level performance and update after practice.

5. **As a player,** I want typing games so that I can practise in an engaging way.
   **Acceptance:** Games track scores and accuracy, and update performance records.

6. **As a student,** I want timed typing tests so that I can measure my speed and accuracy.
   **Acceptance:** A completed test displays WPM, accuracy, errors, and a saved result.

7. **As a returning user,** I want a progress dashboard so that I can see how I am improving.
   **Acceptance:** The dashboard summarizes lessons, tests, games, and weak keys.

8. **As a privacy-conscious user,** I want to control my stored data so that I can practise without unnecessary tracking.
   **Acceptance:** The user can inspect available data controls and clear local progress.

## 6. Weak-Key Detection and Personalization

- Record key-level outcomes, such as correct and incorrect presses, for each activity.
- Calculate per-key accuracy using a documented method and a minimum sample count.
- Rank keys with low accuracy or repeated errors as weak keys.
- Avoid treating a key as weak based on only one or two attempts.
- Generate drills using weak keys plus relevant neighboring or home-row keys.
- Recalculate recommendations as new sessions are completed.
- If there is insufficient data, show a friendly message encouraging the user to complete lessons or a practice session.

The exact minimum sample size, weighting by activity type, and recommendation thresholds should be configurable and validated during testing.

## 7. Information Architecture

Primary navigation:

- Home
- Learn
- Practice
- Play
- Test
- Progress
- Help

Secondary/help pages:

- Finger Guide
- History
- Pricing (future, if monetization is introduced)
- About
- Privacy
- Terms
- Refunds (only if payments are introduced)

## 8. Non-Functional Requirements

- **Performance:** Typing input feedback should feel immediate; avoid unnecessary network requests during active typing.
- **Reliability:** Saved progress should survive reloads and normal browser restarts.
- **Responsive design:** Support desktop, tablet, and mobile layouts, while prioritizing physical-keyboard use for typing activities.
- **Accessibility:** Support keyboard navigation, readable contrast, clear focus indicators, and instructions that do not rely on color alone.
- **Security:** Validate user input and secure any account or synchronization endpoints.
- **Maintainability:** Keep lesson content, key mappings, scoring rules, and thresholds configurable.
- **Privacy:** Collect only necessary information and do not send typed content to analytics services.

## 9. Technical Planning Requirements

Before implementation, select and document:

- Frontend framework and styling approach.
- State management and routing.
- Local persistence strategy.
- Optional backend, database, and authentication approach.
- Data models for users, lessons, lesson attempts, practice sessions, game sessions, test results, and key-level performance.
- API endpoints if a backend is used.
- Unit, integration, accessibility, and end-to-end testing tools.
- Hosting, deployment, monitoring, and error-reporting strategy.

The architecture should support local-first usage and allow optional synchronization in a later phase.

## 10. MVP Prioritization (MoSCoW)

### Must have

- Responsive application shell and navigation.
- Ten progressive lessons.
- Interactive keyboard and finger guide.
- Practice drills by row, hand, words, and sentences.
- Catch the Letter and Rocket Typing games.
- Timed typing tests with WPM and accuracy.
- Local persistence for activity and progress.
- Dashboard, history, and weak-key recommendations.
- Data-clearing controls.

### Should have

- Achievement system.
- Detailed performance charts.
- Configurable test durations and difficulty.
- Enhanced accessibility options.
- Exportable progress summaries.

### Could have

- Optional accounts and cross-device synchronization.
- Additional keyboard layouts and languages.
- Custom practice content.
- More games and themed challenges.

### Won't have in the initial MVP

- Public leaderboards and social features.
- Paid subscriptions.
- Native mobile applications.
- AI-generated courses.

## 11. Success Metrics

Track the following metrics without collecting typed content:

- **Activation rate:** percentage of new users who complete their first meaningful lesson or practice activity.
- **Lesson completion rate:** percentage of started lessons that are completed.
- **Course completion rate:** percentage of users who complete all 10 lessons.
- **Typing improvement:** change in WPM between comparable tests over time.
- **Accuracy improvement:** change in typing accuracy between comparable tests.
- **Practice frequency:** practice sessions per active user.
- **Retention:** percentage of users who return after 7 and 30 days.
- **Test completion rate:** percentage of started tests that are completed.
- **Game engagement:** game completion and replay rates.
- **Weak-key follow-through:** percentage of users who complete a recommended weak-key drill.

Establish baseline measurements after launch and set numerical targets once early usage data is available.

## 12. Testing and Quality Assurance

- Unit-test WPM, accuracy, scoring, star thresholds, and weak-key calculations.
- Test lesson unlocking and progress persistence.
- Test game scoring, level progression, pause/restart, and completion.
- Test keyboard input, backspaces, punctuation, capitalization, and Shift behavior.
- Test empty states, interrupted sessions, and browser refreshes.
- Test responsive layouts and keyboard accessibility.
- Verify that analytics do not receive typed content.
- Test data clearing and, if implemented, account synchronization and deletion.

## 13. Risks and Mitigations

- **Inconsistent typing metrics:** Define and test formulas centrally.
- **Unreliable weak-key recommendations:** Require sufficient samples and document the algorithm.
- **Loss of local progress:** Handle storage errors and provide clear data-management guidance.
- **Game mechanics distracting from learning:** Reward accuracy and correct technique alongside speed.
- **Mobile typing limitations:** Make physical-keyboard requirements clear and ensure the rest of the interface remains usable on mobile.
- **Privacy concerns:** Minimize collection and separate optional analytics from typing content.

## 14. Development Milestones

1. **Discovery and architecture:** Confirm scope, scoring rules, data models, and technology choices.
2. **Foundation:** Implement navigation, responsive layout, keyboard visualization, and local persistence.
3. **Learning and practice:** Build lessons, progression, practice drills, and finger guidance.
4. **Games and tests:** Implement both games, timed tests, and validated metrics.
5. **Progress and personalization:** Add history, dashboard, weak-key recommendations, and achievements.
6. **QA and release:** Run automated and manual tests, address accessibility and performance issues, and deploy.

## 15. Definition of Done

The MVP is ready when:

- All Must-have features work as specified.
- Lesson progression, scoring, and typing metrics pass automated tests.
- Progress persists across reloads.
- Dashboard statistics match recorded activity.
- Weak-key recommendations use actual performance data.
- The application works on supported screen sizes.
- Core interactions are keyboard-accessible.
- Users can clear their stored progress.
- Privacy requirements are verified.
- Deployment instructions and known limitations are documented.

## 16. Expected Outcome

Deliver a production-quality, responsive typing platform that makes touch typing easier to learn, enjoyable to practise, and measurable over time. The product should emphasize correct technique and accuracy first, then help users build speed through consistent, personalized practice.
