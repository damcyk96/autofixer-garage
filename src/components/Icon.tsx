import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Text } from 'react-native';

import { fonts } from '@/theme/tokens';

/** SF Symbol on iOS; a typographic glyph elsewhere (SF Symbols are Apple-only). */
const FALLBACK_GLYPHS: Record<string, string> = {
  'chevron.right': '›',
  pencil: '✎',
  plus: '+',
};

type Props = { name: 'chevron.right' | 'pencil' | 'plus'; size: number; color: string };

export function Icon({ name, size, color }: Props) {
  const fallback = (
    <Text style={{ fontFamily: fonts.regular, fontSize: size * 1.5, lineHeight: size * 1.6, color }}>
      {FALLBACK_GLYPHS[name]}
    </Text>
  );
  return (
    <SymbolView name={name as SymbolViewProps['name']} size={size} tintColor={color} fallback={fallback} />
  );
}
