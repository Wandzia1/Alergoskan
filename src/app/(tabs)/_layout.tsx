import { Tabs } from 'expo-router/js-tabs';
import React from 'react';
import { Text, type ColorValue } from 'react-native';
import { colors } from '../../theme/theme';

function TabIcon({ symbol, color }: { symbol: string; color: ColorValue }) {
  return <Text style={{ fontSize: 20, color }}>{symbol}</Text>;
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        headerTitleStyle: { color: colors.text },
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Skanuj', tabBarIcon: ({ color }) => <TabIcon symbol="▦" color={color} /> }}
      />
      <Tabs.Screen
        name="history"
        options={{ title: 'Historia', tabBarIcon: ({ color }) => <TabIcon symbol="☰" color={color} /> }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: 'Mój profil', tabBarIcon: ({ color }) => <TabIcon symbol="♥" color={color} /> }}
      />
    </Tabs>
  );
}
