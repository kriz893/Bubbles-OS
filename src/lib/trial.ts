export function getInitialTrialData() {
  const trialDays = 14;
  return {
    plan: "TRIAL",
    hadTrial: true,
    trialEndsAt: new Date(Date.now() + trialDays * 24 * 60 * 60 * 1000),
    trialActionsUsed: 0,
    trialActionLimit: 100,
  };
}