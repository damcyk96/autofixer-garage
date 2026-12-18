import { Text, View } from 'react-native';

import { colors, fonts } from '@/theme/tokens';

/** Polish registration plate: the car's identity, instantly "mine". */
export function Plate({ number }: { number: string }) {
  return (
    <View
      accessibilityLabel={`Tablica rejestracyjna ${number}`}
      style={{
        flexDirection: 'row',
        alignSelf: 'flex-start',
        borderRadius: 5,
        borderCurve: 'continuous',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.28)',
        overflow: 'hidden',
      }}
    >
      <View style={{ backgroundColor: colors.plateBlue, paddingHorizontal: 4, justifyContent: 'flex-end', paddingBottom: 2 }}>
        <Text style={{ fontFamily: fonts.semibold, fontSize: 8, color: '#fff' }}>PL</Text>
      </View>
      <Text
        style={{
          fontFamily: fonts.semibold,
          fontSize: 12,
          letterSpacing: 1.6,
          color: colors.text,
          paddingHorizontal: 8,
          paddingVertical: 3,
        }}
      >
        {number}
      </Text>
    </View>
  );
}
