# TODO: Update Frontend for Subcategory Support

## Step 1: Update Frontend Types
- [x] Add `subcategory?: string;` to Question, QuizAnswer, LeaderboardEntry, StartQuizResponse, and QuizResults interfaces in frontend/src/types.ts

## Step 2: Update API Service
- [x] Modify startQuiz method in frontend/src/services/api.ts to accept subcategory parameter and include it in the POST request body

## Step 3: Update QuizSetup Component
- [x] Add state for subcategories and selectedSubcategory in frontend/src/pages/QuizSetup.tsx
- [x] Add useEffect to load subcategories when category changes
- [x] Add loadSubcategories async function
- [x] Add UI for subcategory selection (grid of buttons) after category selection
- [x] Update handleStartQuiz to pass selectedSubcategory to startQuiz API call
