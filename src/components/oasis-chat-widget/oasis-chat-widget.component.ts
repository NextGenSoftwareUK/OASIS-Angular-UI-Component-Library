import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { NgIf } from '@angular/common';
import type { MessagingViewOptions } from '@oasisomniverse/web4-api/messaging';
import { Subscription } from 'rxjs';
import { OasisMessagingService } from '../../services/oasis-messaging.service';
import { OasisMessagingComponent } from '../oasis-messaging/oasis-messaging.component';

/** Floating chat button with an unread badge. Requires `OasisMessagingService.connect()` to have been called. */
@Component({
  selector: 'oasis-chat-widget',
  standalone: true,
  imports: [NgIf, OasisMessagingComponent],
  template: `
    <div style="position: fixed; bottom: 16px; z-index: 1000" [style.left.px]="position === 'bottom-left' ? 16 : null" [style.right.px]="position === 'bottom-right' ? 16 : null">
      <div *ngIf="open" style="width: min(380px, calc(100vw - 32px)); height: min(520px, 70vh); margin-bottom: 8px">
        <oasis-messaging [theme]="theme" [resolveName]="resolveName"></oasis-messaging>
      </div>
      <button type="button" [attr.aria-label]="open ? 'Close chat' : 'Open chat' + (unread ? ', ' + unread + ' unread' : '')"
        style="width: 52px; height: 52px; border-radius: 26px; border: 0; background: #00c8ff; color: #04121f; font-size: 22px; cursor: pointer; position: relative"
        (click)="open = !open">
        💬
        <span *ngIf="unread > 0 && !open"
          style="position: absolute; top: -4px; right: -4px; background: #ff4d6d; color: #fff; border-radius: 10px; font-size: 12px; padding: 0 6px">{{ unread }}</span>
      </button>
    </div>
  `
})
export class OasisChatWidgetComponent implements OnInit, OnDestroy {
  @Input() position: 'bottom-right' | 'bottom-left' = 'bottom-right';
  @Input() defaultOpen = false;
  @Input() theme: MessagingViewOptions['theme'] = 'oasis';
  @Input() resolveName?: MessagingViewOptions['resolveName'];

  open = false;
  unread = 0;
  private sub?: Subscription;

  constructor(private readonly messaging: OasisMessagingService) {}

  ngOnInit(): void {
    this.open = this.defaultOpen;
    this.sub = this.messaging.state$.subscribe((s) => {
      this.unread = s ? s.conversations.reduce((n, c) => n + c.unreadCount, 0) : 0;
    });
  }

  ngOnDestroy(): void { this.sub?.unsubscribe(); }
}
