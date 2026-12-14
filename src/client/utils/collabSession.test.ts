import { describe, expect, it, vi } from 'vitest';
import { isCollabLogoutMessage, reconnectFromDialog } from './collabSession';

const collabBaseUrl = 'https://mermaid.ai';

describe('isCollabLogoutMessage', () => {
  it('accepts the logout message sent by the collab /oauth/error page', () => {
    expect(
      isCollabLogoutMessage(
        { origin: 'https://mermaid.ai', data: { action: 'logout' } },
        collabBaseUrl
      )
    ).toBe(true);
  });

  it('accepts it when the base URL has a path or trailing slash', () => {
    expect(
      isCollabLogoutMessage(
        { origin: 'https://test.mermaidchart.com', data: { action: 'logout' } },
        'https://test.mermaidchart.com/'
      )
    ).toBe(true);
  });

  it('ignores logout messages from any other origin', () => {
    expect(
      isCollabLogoutMessage(
        { origin: 'https://evil.example', data: { action: 'logout' } },
        collabBaseUrl
      )
    ).toBe(false);
  });

  it.each(['save', 'edit', 'view', 'cancel', 'navigateBack'])(
    'leaves the existing %s action alone',
    (action) => {
      expect(
        isCollabLogoutMessage(
          { origin: 'https://mermaid.ai', data: { action } },
          collabBaseUrl
        )
      ).toBe(false);
    }
  );

  it('ignores non-object payloads such as closeDialog', () => {
    expect(
      isCollabLogoutMessage(
        { origin: 'https://mermaid.ai', data: 'closeDialog' },
        collabBaseUrl
      )
    ).toBe(false);
    expect(
      isCollabLogoutMessage(
        { origin: 'https://mermaid.ai', data: null },
        collabBaseUrl
      )
    ).toBe(false);
  });

  it('fails closed on an invalid base URL', () => {
    expect(
      isCollabLogoutMessage(
        { origin: 'https://mermaid.ai', data: { action: 'logout' } },
        'not a url'
      )
    ).toBe(false);
  });
});

describe('reconnectFromDialog', () => {
  it('clears the stored token, opens the sidebar sign-in, then closes the dialog', async () => {
    const calls: string[] = [];
    await reconnectFromDialog({
      resetOAuth: vi.fn(async () => {
        calls.push('resetOAuth');
      }),
      openSidebar: vi.fn(async () => {
        calls.push('openSidebar');
      }),
      closeDialog: vi.fn(() => {
        calls.push('closeDialog');
      }),
    });
    expect(calls).toEqual(['resetOAuth', 'openSidebar', 'closeDialog']);
  });

  it('still closes the dialog when the reset fails, so no dead frame is left', async () => {
    const closeDialog = vi.fn();
    const openSidebar = vi.fn(async () => undefined);
    const error = vi
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);
    await reconnectFromDialog({
      resetOAuth: vi.fn(async () => {
        throw new Error('boom');
      }),
      openSidebar,
      closeDialog,
    });
    expect(openSidebar).not.toHaveBeenCalled();
    expect(closeDialog).toHaveBeenCalledTimes(1);
    error.mockRestore();
  });
});
