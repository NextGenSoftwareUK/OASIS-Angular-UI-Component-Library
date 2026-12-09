import '@angular/compiler';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@oasisomniverse/web4-api/messaging', () => {
  const state = { connection: 'offline', conversations: [], messages: {}, typing: {}, pendingCount: 0, authRequired: false };
  return {
    messagingFromClient: vi.fn(() => ({
      start: vi.fn(async () => {}),
      dispose: vi.fn(),
      subscribe: vi.fn(() => () => {}),
      getState: () => state
    })),
    createMessagingView: vi.fn(() => ({ destroy: vi.fn() }))
  };
});

import { messagingFromClient } from '@oasisomniverse/web4-api/messaging';
import { OasisMessagingService, type OASISClientLike } from '../src/services/oasis-messaging.service';

const client: OASISClientLike = {
  http: { baseUrl: 'https://api.example.test' },
  tokenStore: { getToken: () => 'jwt' },
  auth: { getSession: () => ({ avatarId: 'avatar-1' }) }
};

const services: OasisMessagingService[] = [];
afterEach(() => {
  while (services.length) services.pop()!.disconnect();
  vi.mocked(messagingFromClient).mockClear();
});

function service() {
  const s = new OasisMessagingService();
  services.push(s);
  return s;
}

describe('OasisMessagingService: end-to-end encryption', () => {
  it("connect() creates its controller with encryption 'required' by default", async () => {
    await service().connect(client);
    expect(messagingFromClient).toHaveBeenCalledWith(client, 'avatar-1', { encryption: 'required' });
  });

  it('connect() passes an explicit opt-out through', async () => {
    await service().connect(client, undefined, { encryption: 'off' });
    expect(messagingFromClient).toHaveBeenCalledWith(client, 'avatar-1', { encryption: 'off' });
    await service().connect(client, 'avatar-2', { encryption: 'whenAvailable' });
    expect(messagingFromClient).toHaveBeenLastCalledWith(client, 'avatar-2', { encryption: 'whenAvailable' });
  });

  it('connect() refuses an unknown encryption value without creating a controller', async () => {
    await expect(service().connect(client, undefined, { encryption: 'none' as never })).rejects.toThrow(/Unknown messaging encryption/);
    expect(messagingFromClient).not.toHaveBeenCalled();
  });
});
