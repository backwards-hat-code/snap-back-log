// src/index.ts
import { HatRack } from '@backwards-hat-code/hat-rack-storage';

export interface LoggerConfig {
  /** Your App Name (e.g., 'EME') */
  appName: string;
  /** The specific module (e.g., 'Map') */
  appLocation: string;
}

export class SnapBackLog {
  private storage: HatRack;
  private config: LoggerConfig;
  private isDebugEnabled: boolean = false;

  constructor(config: LoggerConfig) {
    this.config = config;

    // 1. Initialize HatRack to manage our settings
    // We map the logger's "location" to HatRack's "location"
    this.storage = new HatRack({
      appInitials: config.appName,
      appLocation: config.appLocation,
    });

    // 2. Check immediately if debug is on
    this.checkDebugStatus();

    // 3. Subscribe to changes!
    // If the user turns on debug in the console, we start logging instantly.
    this.storage.subscribe<boolean>('debug', (val) => {
      this.isDebugEnabled = !!val;
      if (this.isDebugEnabled) {
        console.log(`[${this.getHeader()}] 🟢 Debug Mode Enabled`);
      } else {
        console.log(`[${this.getHeader()}] 🔴 Debug Mode Disabled`);
      }
    });
  }

  /**
   * Checks the storage to see if we should be logging.
   */
  private async checkDebugStatus() {
    const enabled = await this.storage.getItem<boolean>('debug');
    this.isDebugEnabled = !!enabled;

    // STARTUP TRACE:
    // Check if 'startup-trace' is enabled.
    // This is useful to see boot logs without enabling full debug forever.
    const trace = await this.storage.getItem<boolean>('startup-trace');
    if (trace) {
      console.groupCollapsed(`[${this.getHeader()}] 🚀 Startup Trace`);
      console.log('Logger initialized');
      console.log('Config:', this.config);
      console.groupEnd();
    }
  }

  private getHeader(): string {
    return `${this.config.appName}:${this.config.appLocation}`;
  }

  /**
   * Turn on debugging for a set amount of time.
   * @param minutes How long to keep debug on? (Default: 30 mins)
   */
  async enableDebug(minutes: number = 30) {
    // We use HatRack's TTL feature!
    // It will auto-delete the 'debug' key after the time is up.
    await this.storage.setItem('debug', true, { ttl: minutes * 60 * 1000 });
    console.log(`[${this.getHeader()}] Debugging enabled for ${minutes} minutes.`);
  }

  /**
   * Turn off debugging manually.
   */
  async disableDebug() {
    await this.storage.removeItem('debug');
  }

  /**
   * Standard Log: Only shows if Debug is TRUE.
   */
  log(message: string, data?: unknown) {
    if (!this.isDebugEnabled) return;

    const header = `[${this.getHeader()}]`;
    if (data) {
      console.log(header, message, data);
    } else {
      console.log(header, message);
    }
  }

  /**
   * Errors should usually always show, but we can tag them.
   */
  error(message: string, error?: unknown) {
    const header = `[${this.getHeader()}] ❌`;
    console.error(header, message, error || '');
  }
}
