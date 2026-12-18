import * as Haptics from 'expo-haptics';

/**
 * Product-level haptic vocabulary. Components call intent ("sheet opened"),
 * not a raw feedback style, so the rules live in one place.
 */
const enabled = process.env.EXPO_OS === 'ios';

function run(effect: () => Promise<void>): void {
  if (!enabled) return;
  effect().catch(() => {
    // Haptics are best-effort; a missing engine must never break the UI.
  });
}

export const haptics = {
  sheetOpen: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)),
  sheetClose: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  success: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  select: () => run(() => Haptics.selectionAsync()),
};
