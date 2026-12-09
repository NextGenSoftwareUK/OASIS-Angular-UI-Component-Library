import { AfterViewInit, Component, ElementRef, Input, OnChanges, OnDestroy, ViewChild } from '@angular/core';
import { createMessagingView, type MessagingController, type MessagingView, type MessagingViewOptions } from '@oasisomniverse/web4-api/messaging';
import { OasisMessagingService } from '../../services/oasis-messaging.service';

/**
 * Complete chat UI (conversations, groups, receipts, typing, offline banner). Uses the connected
 * `OasisMessagingService` unless a `controller` is passed. Theme with CSS variables:
 * --oasis-chat-bg, -fg, -accent, -muted, -bubble-own, -bubble-other, -border.
 */
@Component({
  selector: 'oasis-messaging',
  standalone: true,
  template: `<div #host style="height: 100%; min-height: 360px"></div>`
})
export class OasisMessagingComponent implements AfterViewInit, OnChanges, OnDestroy {
  @ViewChild('host', { static: true }) host!: ElementRef<HTMLElement>;
  @Input() controller?: MessagingController;
  @Input() theme: MessagingViewOptions['theme'] = 'oasis';
  @Input() resolveName?: MessagingViewOptions['resolveName'];
  @Input() initialConversationId?: string;
  @Input() allowNewConversations = true;
  @Input() placeholder?: string;
  /** The Verify screen for comparing safety numbers in encrypted direct chats (needs an encrypting controller). */
  @Input() showSafetyNumbers = true;

  private view: MessagingView | null = null;
  private ready = false;

  constructor(private readonly messaging: OasisMessagingService) {}

  ngAfterViewInit(): void { this.ready = true; this.mount(); }
  ngOnChanges(): void { if (this.ready) this.mount(); }
  ngOnDestroy(): void { this.view?.destroy(); }

  private mount(): void {
    this.view?.destroy();
    this.view = createMessagingView(this.host.nativeElement, this.controller ?? this.messaging.controller, {
      theme: this.theme, resolveName: this.resolveName, initialConversationId: this.initialConversationId,
      allowNewConversations: this.allowNewConversations, placeholder: this.placeholder,
      showSafetyNumbers: this.showSafetyNumbers
    });
  }
}
