# Snap Back Log 🧢

A browser-first logger designed for production apps. It features **Auto-Expiration** (debug flags turn themselves off), **Startup Tracing**, and granular **Location Filtering**.

Built on top of [Hat Rack Storage](https://github.com/backwards-hat-code/hat-rack-storage).

> "Debug in production without leaving a mess."

## Features

- ⏱️ **Time-Bomb Debugging:** Enable logs for 30 minutes. When the time is up, they stop. No more spamming user consoles.
- 📍 **Location Context:** filtering by App Name and Location (e.g., `EME:Map` vs `EME:Users`).
- 🚀 **Startup Trace:** View boot-sequence logs in a collapsed group without enabling full debug mode.
- 🔇 **Silent by Default:** 0kb of console output unless explicitly enabled via LocalStorage.

## Installation

```bash
npm install @backwards-hat-code/snap-back-log
```

## Usage

1. Setup

Initialize the logger at the top of your module/component.

```typescript
import { SnapBackLog } from '@backwards-hat-code/snap-back-log';

const logger = new SnapBackLog({
  appName: 'EME', // Your Application Name
  appLocation: 'Map', // The specific feature/module
});
```

2. Logging

These logs will not appear in the console by default.

```typescript
// Standard Log
logger.log('Map loaded successfully', { lat: 10, long: -85 });

// Error Log (Always tagged with location)
logger.error('Failed to load tiles', err);
```

3. Enabling Debug (The Magic Part)

You (or your support team) can enable logs directly in the browser console. Because it uses HatRack, the logger listens for these changes instantly.

In the Browser Console:

```javascript
// 1. Initialize the storage helper (if you expose it)
// OR simpler: manually set the key in LocalStorage

// Enable for 1 hour (default)
// Key format: bh:{app}:{location}:debug
localStorage.setItem('bh:eme:map:debug', 'true');
```

The logger detects this change immediately and starts printing.

4. The "Auto-Off" Feature

To prevent leaving debug mode on forever, use the programmatic enabler:

```typescript
// Enable debug for strictly 10 minutes
await logger.enableDebug(10);

// ... 11 minutes later, the logs stop automatically.
```

## Startup Trace

Sometimes you only need to see what happens during the boot sequence, but you don't want to see 1,000 logs after that.

Enable the startup-trace key:

```javascript
localStorage.setItem('bh:eme:map:startup-trace', 'true');
```

This groups all initial logs into a collapsed [EME:Map] 🚀 Startup Trace group in the console.

## License

MIT © Backwards Hat
