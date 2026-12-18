import { ActionSheetIOS } from 'react-native';

import { haptics } from '@/theme/haptics';
import { colors, radius } from '@/theme/tokens';

import { Icon } from './icon';
import { PressableScale } from './pressable-scale';
import { QUICK_ACTIONS, type QuickAction } from './quick-actions';

/** iOS: a "+" button that opens the system action sheet — the platform's own pattern instead of a FAB. */
export function QuickActionsMenu({ onAction }: { onAction: (action: QuickAction) => void }) {
  const open = () => {
    haptics.select();
    const options = [...QUICK_ACTIONS.map((a) => a.label), 'Anuluj'];
    ActionSheetIOS.showActionSheetWithOptions(
      { options, cancelButtonIndex: options.length - 1, userInterfaceStyle: 'dark', tintColor: colors.text },
      (index) => {
        const action = QUICK_ACTIONS[index];
        if (action) onAction(action.key);
      },
    );
  };

  return (
    <PressableScale
      onPress={open}
      accessibilityRole="button"
      accessibilityLabel="Szybkie akcje"
      hitSlop={8}
      style={{
        width: 36,
        height: 36,
        borderRadius: radius.md,
        borderCurve: 'continuous',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.surface,
      }}
    >
      <Icon name="plus" size={15} color={colors.text} />
    </PressableScale>
  );
}
