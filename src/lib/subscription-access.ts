export function isDevSubscriptionBypassed(): boolean {
  return (
    process.env.NODE_ENV === 'development' &&
    process.env.NEXT_PUBLIC_BYPASS_SUBSCRIPTION === 'true'
  );
}

export function canAccessWorkspace(hasActiveSubscription: boolean): boolean {
  return isDevSubscriptionBypassed() || hasActiveSubscription;
}