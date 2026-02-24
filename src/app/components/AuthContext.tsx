import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

interface User {
  id: string;
  name: string;
  email?: string;
  balance: number;
  currency: string;
}

interface AuthContextType {
  user: User | null;
  isLoggedIn: boolean;
  isAuthLoading: boolean;
  accessToken: string;
  login: () => void;
  signup: () => void;
  openTokenPage: () => void;
  logout: () => void;
  completeOAuthFromLocation: () => Promise<boolean>;
}

const DERIV_APP_ID = import.meta.env.VITE_DERIV_APP_ID || '';
const DERIV_BRAND = import.meta.env.VITE_DERIV_BRAND || 'deriv';
const DERIV_LANG = import.meta.env.VITE_DERIV_LANG || 'EN';
const DERIV_OAUTH_URL = import.meta.env.VITE_DERIV_OAUTH_URL || 'https://oauth.deriv.com/oauth2/authorize';
const DERIV_SIGNUP_URL = import.meta.env.VITE_DERIV_SIGNUP_URL || 'https://deriv.com/signup/';
const DERIV_TOKEN_URL = import.meta.env.VITE_DERIV_TOKEN_URL || 'https://app.deriv.com/account/api-token';
const DERIV_WS_URL = import.meta.env.VITE_DERIV_WS_URL || 'wss://ws.derivws.com/websockets/v3';
const TOKEN_STORAGE_KEY = 'deriv_oauth_token';
const OAUTH_STATE_KEY = 'deriv_oauth_state';

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoggedIn: false,
  isAuthLoading: true,
  accessToken: '',
  login: () => {},
  signup: () => {},
  openTokenPage: () => {},
  logout: () => {},
  completeOAuthFromLocation: async () => false,
});

export function useAuth() {
  return useContext(AuthContext);
}

function buildLoginUrl() {
  if (!DERIV_APP_ID) {
    return '';
  }
  const redirectUri = `${window.location.origin}/auth/deriv-callback`;
  const state = `${Math.random().toString(36).slice(2)}.${Date.now()}`;
  localStorage.setItem(OAUTH_STATE_KEY, state);

  const params = new URLSearchParams({
    app_id: DERIV_APP_ID,
    l: DERIV_LANG,
    brand: DERIV_BRAND,
    redirect_uri: redirectUri,
    state,
  });
  return `${DERIV_OAUTH_URL}?${params.toString()}`;
}

function readOAuthPayloadFromLocation() {
  const hashParams = new URLSearchParams(window.location.hash.replace('#', ''));
  const queryParams = new URLSearchParams(window.location.search);

  const token =
    hashParams.get('access_token') ||
    hashParams.get('token1') ||
    queryParams.get('access_token') ||
    queryParams.get('token1') ||
    '';

  const state = hashParams.get('state') || queryParams.get('state') || '';
  return { token, state };
}

async function fetchDerivUser(token: string): Promise<User | null> {
  return new Promise((resolve) => {
    const ws = new WebSocket(`${DERIV_WS_URL}?app_id=${DERIV_APP_ID}`);
    const timeout = setTimeout(() => {
      ws.close();
      resolve(null);
    }, 8000);

    ws.onopen = () => {
      ws.send(JSON.stringify({ authorize: token }));
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.error) {
        clearTimeout(timeout);
        ws.close();
        resolve(null);
        return;
      }

      if (data.msg_type === 'authorize' && data.authorize) {
        const auth = data.authorize;
        clearTimeout(timeout);
        ws.close();
        resolve({
          id: auth.loginid || 'Deriv User',
          name: auth.fullname || auth.email || 'Deriv Trader',
          email: auth.email,
          balance: Number(auth.balance || 0),
          currency: auth.currency || 'USD',
        });
      }
    };

    ws.onerror = () => {
      clearTimeout(timeout);
      ws.close();
      resolve(null);
    };
  });
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState('');
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  const applyToken = useCallback(async (token: string) => {
    if (!token) {
      setUser(null);
      setAccessToken('');
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      return false;
    }

    const profile = await fetchDerivUser(token);
    if (!profile) {
      setUser(null);
      setAccessToken('');
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      return false;
    }

    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    setAccessToken(token);
    setUser(profile);
    return true;
  }, []);

  const completeOAuthFromLocation = useCallback(async () => {
    const { token, state } = readOAuthPayloadFromLocation();
    if (!token) return false;

    const expectedState = localStorage.getItem(OAUTH_STATE_KEY) || '';
    if (expectedState && state && state !== expectedState) {
      localStorage.removeItem(OAUTH_STATE_KEY);
      return false;
    }

    const ok = await applyToken(token);
    localStorage.removeItem(OAUTH_STATE_KEY);
    window.history.replaceState({}, document.title, window.location.pathname);
    return ok;
  }, [applyToken]);

  useEffect(() => {
    let cancelled = false;

    const hydrateAuth = async () => {
      const fromUrl = await completeOAuthFromLocation();
      if (cancelled) return;

      if (fromUrl) {
        setIsAuthLoading(false);
        return;
      }

      const savedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
      if (!savedToken) {
        setIsAuthLoading(false);
        return;
      }

      await applyToken(savedToken);
      if (!cancelled) setIsAuthLoading(false);
    };

    hydrateAuth();

    return () => {
      cancelled = true;
    };
  }, [completeOAuthFromLocation, applyToken]);

  const value = useMemo<AuthContextType>(() => ({
    user,
    isLoggedIn: !!user,
    isAuthLoading,
    accessToken,
    login: () => {
      const loginUrl = buildLoginUrl();
      if (!loginUrl) {
        alert('Set VITE_DERIV_APP_ID to your own Deriv app id (registered as johtehfresh.site) to continue.');
        return;
      }
      window.location.href = loginUrl;
    },
    signup: () => {
      window.open(DERIV_SIGNUP_URL, '_self');
    },
    openTokenPage: () => {
      window.open(DERIV_TOKEN_URL, '_blank', 'noreferrer');
    },
    logout: () => {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(OAUTH_STATE_KEY);
      setAccessToken('');
      setUser(null);
    },
    completeOAuthFromLocation,
  }), [user, isAuthLoading, accessToken, completeOAuthFromLocation]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
