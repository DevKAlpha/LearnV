import type { UiSound } from "./ui-sounds";

/**
 * Startup-side door to the chrome's sounds (ui-sounds.ts), which load off the startup path.
 * Hover, focus and the press warm the module like the routes, so the click itself plays the sound:
 * Safari unlocks audio only inside the gesture. Before the module arrives, a click still plays it
 * once loaded; a failed load stays silent and is retried on the next gesture.
 */
let sounds: typeof import("./ui-sounds") | undefined;
let loading: Promise<typeof import("./ui-sounds")> | undefined;

function load() {
  loading ??= import("./ui-sounds").then((module) => (sounds = module), (error: unknown) => {
    loading = undefined;
    throw error;
  });
  return loading;
}

export function warmUiSound(): void {
  if (!sounds) void load().catch(() => undefined);
}

export function playUiSound(sound: UiSound): void {
  if (sounds) sounds.playUiSound(sound);
  else void load().then((module) => module.playUiSound(sound)).catch(() => undefined);
}
