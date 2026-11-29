// Remembers that the signed-in session just accepted the current terms, so the tab layout stops
// redirecting to the terms screen while it refreshes the home payload.
let acceptedFor: string | null = null;
export const markLegalAccepted = (token: string | null) => {
  acceptedFor = token;
};
export const legalAccepted = (token: string | null) => !!token && acceptedFor === token;
