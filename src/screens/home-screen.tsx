import { Text, View } from 'react-native';

import { colors, type } from '@/theme/tokens';

export function HomeScreen() {
  return (
    <View style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={type.heading}>Autofixer Garage</Text>
    </View>
  );
}
