import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { useAppDispatch } from "../store/hooks.js";
import { refreshToken, logout } from "../store/authSlice.js";
import { registerAuthFailureCallback, getRefreshToken } from "../api/client.js";

interface AppInitializerProps {
  children: ReactNode;
}

// Runs once on startup: registers the client's auth-failure callback (so the
// client can trigger a Redux logout without importing the store) and attempts
// a token refresh to restore a session after a page reload. The useRef guard
// ensures the refresh fires only once even though React 19 StrictMode runs
// effects twice in development.
function AppInitializer({ children }: AppInitializerProps) {
  const dispatch = useAppDispatch();
  const didInit = useRef(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (didInit.current) {
      return;
    }
    didInit.current = true;

    // Let the API client tear down auth state on an unrecoverable 401.
    registerAuthFailureCallback(() => {
      void dispatch(logout());
    });

    const init = async () => {
      // Only attempt a refresh if we have a persisted refresh token.
      if (getRefreshToken()) {
        await dispatch(refreshToken());
      }
      setReady(true);
    };

    void init();
  }, [dispatch]);

  if (!ready) {
    return <div>Loading...</div>;
  }

  return <>{children}</>;
}

export default AppInitializer;
