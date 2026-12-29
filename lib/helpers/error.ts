import axios from "axios";

export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const detail = (err.response?.data as { detail?: unknown })?.detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail) && detail.length > 0) {
      const first = detail[0] as { msg?: string };
      if (first?.msg) return first.msg;
    }
    if (err.response?.status === 401)
      return "Session expired — please log in again.";
    if (err.response?.status === 403) return "You don't own this poll.";
    if (err.response?.status === 422)
      return "Please check the highlighted fields.";
  }
  return "Couldn't save. Please try again.";
}

export function extractMessageSignIn(error: unknown): string {
  if (!axios.isAxiosError(error)) {
    return "Something went wrong. Please try again.";
  }

  const status = error.response?.status;

  // Keep login failures generic rather than revealing account existence.
  if (status === 400 || status === 401 || status === 403) {
    return "Unable to sign in with those credentials.";
  }

  if (status === 429) {
    return "Too many sign-in attempts. Please try again shortly.";
  }

  if (status === 422) {
    return "Check your email and password, then try again.";
  }

  if (!error.response) {
    return "Couldn't connect to the server. Check your connection and try again.";
  }

  if (status && status >= 500) {
    return "Authentication service is unavailable. Try again shortly.";
  }

  return "Something went wrong. Please try again.";
}

export function extractMessageSignup(error: unknown): string {
  if (!axios.isAxiosError(error))
    return "Something went wrong. Please try again.";

  const status = error.response?.status;

  if (status === 409) {
    return "That username or email is already registered. Try signing in instead.";
  }
  if (status === 422) {
    return "Please check your details and try again.";
  }
  if (status === 429) {
    return "Too many attempts. Please wait a moment before trying again.";
  }
  if (!error.response) {
    return "Couldn't connect to the server. Check your connection and try again.";
  }
  if (status && status >= 500) {
    return "Authentication service is unavailable. Try again shortly.";
  }

  return "Could not create your account. Please try again.";
}
