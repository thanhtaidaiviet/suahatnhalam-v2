const GUEST_USER_ID_KEY = 'guest-user-id';

export function getGuestUserId() {
  if (typeof window === 'undefined') return 'guest1';

  const existing = window.localStorage.getItem(GUEST_USER_ID_KEY);
  if (existing) return existing;

  const generated = `guest${Math.floor(Math.random() * 100000)}`;
  window.localStorage.setItem(GUEST_USER_ID_KEY, generated);
  return generated;
}
