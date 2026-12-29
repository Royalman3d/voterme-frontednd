import { isAxiosError } from "axios";

export function privateRequestError(
  error: unknown,
  operation: "unlock" | "vote",
): string {
  const status = isAxiosError(error) ? error.response?.status : undefined;

  if (status === 429)
    return "Too many attempts. Please wait before trying again.";
  if (status === 401 || status === 403) {
    return operation === "unlock"
      ? "Those passkey details weren't accepted. Check them and try again."
      : "Your passkey was not accepted. Ask the organiser for assistance.";
  }
  if (status === 404) {
    return "This ballot could not be accessed. Check your invitation.";
  }
  if (status === 409) {
    return "This passkey may already have been used or voting is no longer available. Contact the organiser.";
  }
  if (status === 400 || status === 422) {
    return operation === "unlock"
      ? "Those passkey details weren't accepted. Check them and try again."
      : "The vote was rejected. Check your ballot and passkey.";
  }
  if (operation === "vote" && voteOutcomeUncertain(error)) {
    return "We couldn't confirm whether your vote was recorded. Contact the organiser before attempting another vote.";
  }
  return operation === "unlock"
    ? "Couldn't open the ballot. Please try again."
    : "Couldn't record your vote. Please try again.";
}

export function voteOutcomeUncertain(error: unknown): boolean {
  if (!isAxiosError(error)) return true;
  return !error.response || error.response.status >= 500;
}