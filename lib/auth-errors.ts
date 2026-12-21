const oauthErrorMessages: Record<string, string> = {
  access_denied: "Google sign-in was cancelled or blocked. Please try again.",
  account_not_linked:
    "An account with this email already exists. Sign in with your email and password instead.",
  account_already_linked_to_different_user:
    "This Google account is already linked to another HealthHelp account.",
  email_not_found: "Your Google account does not have an email address to share.",
  email_not_verified: "Your Google email address is not verified.",
  invalid_code: "Google sign-in could not be completed. Please try again.",
  nonce_binding_missing: "Your sign-in request expired. Please try again.",
  state_invalid: "Your sign-in request expired. Please try again.",
  state_mismatch: "Your sign-in request expired. Please try again.",
  state_not_found: "Your sign-in request expired. Please try again.",
  unable_to_get_user_info: "We couldn't read your Google profile. Please try again.",
};

export function getOAuthErrorMessage(code: string) {
  return oauthErrorMessages[code] ?? "Google sign-in could not be completed. Please try again.";
}
