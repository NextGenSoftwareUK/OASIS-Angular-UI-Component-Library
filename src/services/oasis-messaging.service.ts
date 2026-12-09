import { Injectable, OnDestroy } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { messagingFromClient, type MessagingController, type MessagingState } from '@oasisomniverse/web4-api/messaging';

/** Structural view of a signed-in `OASISClient` from `@oasisomniverse/web4-api`. */
export interface OASISClientLike {
  http: { baseUrl: string };
  tokenStore: { getToken(): string | null };
  auth?: { getSession?: () => { avatarId?: string } | null | undefined };
}

/**
 * Offline-first messaging for Angular. Call `connect(client)` once the avatar is signed in (OASIS SSO / HerzID);
 * share this service between <oasis-messaging> and <oasis-chat-widget>.
 */
@Injectable({ providedIn: 'root' })
export class OasisMessagingService implements OnDestroy {
  private ctrl: (MessagingController & { dispose(): void }) | null = null;
  private readonly subject = new BehaviorSubject<MessagingState | null>(null);
  private unsubscribe: (() => void) | null = null;

  readonly state$: Observable<MessagingState | null> = this.subject.asObservable();

  get controller(): MessagingController {
    if (!this.ctrl) throw new Error('OasisMessagingService.connect() must be called first.');
    return this.ctrl;
  }

  get isConnected(): boolean { return this.ctrl !== null; }

  async connect(client: OASISClientLike, avatarId?: string,
    options: { encryption?: 'off' | 'whenAvailable' | 'required' } = {}): Promise<void> {
    const id = avatarId || client.auth?.getSession?.()?.avatarId;
    if (!id) throw new Error('OasisMessagingService.connect needs a signed-in client or an avatarId.');
    this.disconnect();
    this.ctrl = messagingFromClient(client, id, { encryption: options.encryption }) as MessagingController & { dispose(): void };
    this.unsubscribe = this.ctrl.subscribe((s) => this.subject.next(s));
    await this.ctrl.start();
  }

  disconnect(): void {
    this.unsubscribe?.();
    this.ctrl?.dispose();
    this.ctrl = null;
    this.unsubscribe = null;
    this.subject.next(null);
  }

  ngOnDestroy(): void { this.disconnect(); }
}
