# Changelog

## Unreleased

### Changed (security)
- Messaging: `OasisMessagingService.connect()` now creates its engine with end-to-end encryption `'required'` by default
  (before, it used the engine default, plain text), so `<oasis-messaging>` and `<oasis-chat-widget>` encrypt too. A
  message to a recipient who has not published a device key is not sent: it is marked failed with an error. Opt out
  explicitly with the new third argument, `connect(client, avatarId, { encryption: 'whenAvailable' | 'off' })` (`'off'`
  for local tests only). An unknown value throws instead of falling back to a weaker mode. `messagingEncryption()` and
  the `OASISMessagingEncryption` type are exported.
- The `@oasisomniverse/web4-api` peer range is now `>=2.2.0`, the first published version with the `encryption` option.

### Added
- Unit tests for the messaging service: `npm test` (vitest).
