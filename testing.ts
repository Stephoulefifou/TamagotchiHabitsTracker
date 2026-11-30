// TESTING
// One account is the "test account": it gets everything useful for testing.
// Every other account gets the real experience.
//
// Test account                       | Real accounts
// example habits on the first login  | no habits
// starts with 100 apples             | starts with 5 apples (enough to feed the newborn)
// reset buttons (Home and Habits)    | no reset buttons

// SETTINGS
// The email of the test account (create it once with "Sign up" in the app)
export const TEST_EMAIL = "test@te.st";

// Apples at the start (and after a reset)
export const START_APPLES = { test: 100, real: 5 };

// HELPERS
// Is this the test account?
export function isTestAccount(email: string | null | undefined): boolean {
  return email?.toLowerCase() === TEST_EMAIL;
}