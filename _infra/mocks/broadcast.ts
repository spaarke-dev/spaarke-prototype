/**
 * BroadcastChannel dev wrapper.
 *
 * The browser provides a native `BroadcastChannel` constructor — production
 * code uses it directly (e.g., R4-100 wires `sprk_todo:created` between
 * CreateTodoWizard and the widget's refetch listener).
 *
 * This wrapper is OPTIONAL — if you `installBroadcastLogger()`, every
 * `postMessage` and `onmessage` event is logged to the console with the
 * channel name + payload. Useful for debugging cross-frame flows in the
 * harness where the wizard + widget aren't actually in separate frames
 * (everything's in one window, so cross-frame becomes self-frame; the
 * native BroadcastChannel still works fine — this just adds visibility).
 */

let _logging = false;

const _originalBroadcastChannel = window.BroadcastChannel;

export function installBroadcastLogger(): void {
  if (_logging) return;
  _logging = true;

  class LoggingBroadcastChannel extends _originalBroadcastChannel {
    constructor(name: string) {
      super(name);
      // eslint-disable-next-line no-console
      console.log(`[broadcast-mock] BroadcastChannel created: ${name}`);
      this.addEventListener("message", (ev) => {
        // eslint-disable-next-line no-console
        console.log(`[broadcast-mock] [${name}] ← receive`, ev.data);
      });
    }

    postMessage(message: any): void {
      // eslint-disable-next-line no-console
      console.log(`[broadcast-mock] [${this.name}] → post`, message);
      super.postMessage(message);
    }
  }

  (window as any).BroadcastChannel = LoggingBroadcastChannel;
}

export function uninstallBroadcastLogger(): void {
  if (!_logging) return;
  (window as any).BroadcastChannel = _originalBroadcastChannel;
  _logging = false;
}
