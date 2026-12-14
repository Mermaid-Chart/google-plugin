import { useCallback, useEffect, useState } from 'react';
import { serverFunctions } from '../utils/serverFunctions';
import { baseURL } from '../../config/urls';
import analytics from '../../analytics/analytics';

type Status = 'idle' | 'loading' | 'success' | 'error';

interface AuthorizedState {
  authorized: true;
  token: string;
}

interface UnauthorizedState {
  authorized: false;
}

type AuthState = AuthorizedState | UnauthorizedState;

const useAuth = () => {
  const [authState, setAuthState] = useState<null | AuthState>(null);
  const [authStatus, setAuthStatus] = useState<Status>('idle');

  const getAuth = useCallback(async () => {
    setAuthStatus('loading');
    try {
      await serverFunctions.setBaseUrl(baseURL);
      const state = await serverFunctions.getAuthorizationState();
      setAuthState(state as AuthState);
      setAuthStatus('success');
      await serverFunctions.refreshMenu();
    } catch (error) {
      console.log('Error getting auth data', error);
      setAuthStatus('error');
    }
  }, []);

  useEffect(() => {
    getAuth();
  }, [getAuth]);

  const resetAndRecheck = async () => {
    try {
      await serverFunctions.resetOAuth();
      setTimeout(async () => {
        await getAuth();
      }, 500);
    } catch (error) {
      console.error('Error revoking OAuth:', error);
    }
  };

  const signOut = async () => {
    analytics.trackLogout();
    await resetAndRecheck();
  };

  // Collab rejected the stored token: drop it so the Sign in screen comes back.
  const reconnect = resetAndRecheck;

  return { authState, authStatus, getAuth, signOut, reconnect };
};

export default useAuth;
