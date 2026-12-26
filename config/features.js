// Feature flags for the parts of the app that depend on Google Cloud.
//
// Both are off while the Firebase/Gemini project (harmony-code) is suspended:
// Firebase Auth is blocked, so the Google and GitHub sign-in buttons cannot
// work, and the Gemini API answers 403 until the project is restored.
//
// Set a flag back to true once the project is active again.
export const AI_RECOMMENDATIONS_ENABLED = false;
export const SIGN_IN_ENABLED = false;
