import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import React from 'react';
import { View } from 'react-native';
import { HistoryIcon, ProfileIcon, ScanIcon } from '../../components/Icons';
import { useApp } from '../../state/AppContext';
import { colors, fonts } from '../../theme/theme';

export default function TabsLayout() {
  const { ready, onboarded } = useApp();

  if (!ready) return <View style={{ flex: 1, backgroundColor: colors.background }} />;
  // Przy pierwszym uruchomieniu użytkownik trafia na ekran powitalny.
  if (!onboarded) return <Redirect href="/onboarding" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.background, borderTopColor: colors.surfaceRaised, height: 84, paddingTop: 8 },
        tabBarLabelStyle: { fontFamily: fonts.semibold, fontSize: 12 },
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Skanuj', tabBarIcon: ({ color }) => <ScanIcon color={color as string} size={24} /> }}
      />
      <Tabs.Screen
        name="history"
        options={{ title: 'Historia', tabBarIcon: ({ color }) => <HistoryIcon color={color as string} size={24} /> }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: 'Profil', tabBarIcon: ({ color }) => <ProfileIcon color={color as string} size={24} /> }}
      />
    </Tabs>
  );
}
