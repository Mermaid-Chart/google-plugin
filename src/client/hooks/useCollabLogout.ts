import { useEffect, useRef } from 'react';
import { baseURL } from '../../config/urls';
import {
  isCollabLogoutMessage,
  reconnectFromDialog,
} from '../utils/collabSession';
import { handleDialogClose } from '../utils/helpers';
import { serverFunctions } from '../utils/serverFunctions';

/**
 * Calls `onLogout` when the framed collab page asks the plugin to sign in again
 * (the "Reset Access Token" button on collab's /oauth/error page).
 */
const useCollabLogout = (onLogout: () => void | Promise<void>) => {
  const onLogoutRef = useRef(onLogout);
  onLogoutRef.current = onLogout;

  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (!isCollabLogoutMessage(e, baseURL)) return;
      void onLogoutRef.current();
    };

    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, []);
};

export default useCollabLogout;

/**
 * Dialog variant: clears the stored token, opens the sidebar on its Sign in
 * screen and closes the dialog.
 */
export const useDialogCollabLogout = () =>
  useCollabLogout(() =>
    reconnectFromDialog({
      resetOAuth: () => serverFunctions.resetOAuth(),
      openSidebar: () => serverFunctions.openSidebar(),
      closeDialog: handleDialogClose,
    })
  );
