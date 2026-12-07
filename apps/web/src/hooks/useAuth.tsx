import { useAppSelector } from '../app/hooks';

// Logged in = a stored user. The login itself is an httpOnly cookie; if it is
// gone, the next request answers 401 and the app logs out (spec 008).
export function useAuth() {
  const user = useAppSelector((state) => state.auth.user);

  return { isAuthenticated: Boolean(user), user };
}
