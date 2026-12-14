// Handling for the collab "Reset Access Token" page (/oauth/error).
// Its button runs collab's static/js/plugin.js `MC.invalidateToken()`, which posts
// `{ action: 'logout' }` to the window that frames it. Collab sends the user there
// when the plugin's token is rejected, or when identity sign-in refuses to be framed.

export const COLLAB_LOGOUT_ACTION = 'logout';

interface CollabMessage {
  origin: string;
  data: unknown;
}

const getOrigin = (url: string): string | null => {
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
};

/**
 * True only for `{ action: 'logout' }` posted by the collab frame itself, so no
 * other page can sign the user out.
 */
export const isCollabLogoutMessage = (
  event: CollabMessage,
  collabBaseUrl: string
): boolean => {
  const { data } = event;
  if (typeof data !== 'object' || data === null) return false;
  if ((data as { action?: unknown }).action !== COLLAB_LOGOUT_ACTION) {
    return false;
  }
  const collabOrigin = getOrigin(collabBaseUrl);
  return collabOrigin !== null && event.origin === collabOrigin;
};

export interface DialogReconnectDeps {
  resetOAuth: () => Promise<unknown>;
  openSidebar: () => Promise<unknown>;
  closeDialog: () => void;
}

/**
 * Dialogs have no sign-in UI: drop the stored token and open the sidebar, which
 * then shows its Sign in button. The dialog is always closed so it never stays
 * on a dead frame.
 */
export const reconnectFromDialog = async ({
  resetOAuth,
  openSidebar,
  closeDialog,
}: DialogReconnectDeps): Promise<void> => {
  try {
    await resetOAuth();
    await openSidebar();
  } catch (error) {
    console.error('Error restarting sign-in', error);
  } finally {
    closeDialog();
  }
};
