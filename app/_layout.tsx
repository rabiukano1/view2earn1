import "react-native-url-polyfill/auto";
import { Stack } from "expo-router";
import { ThemeProvider } from "../context/ThemeContext";

export default function RootLayout() {
  return (
    <ThemeProvider>
      <Stack screenOptions={{ headerShown: false, animation: "fade" }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="login" />
        <Stack.Screen name="signup" />
        <Stack.Screen name="dashboard" />
        <Stack.Screen name="profile" />
        <Stack.Screen name="notifications" />
        <Stack.Screen name="history" />
        <Stack.Screen name="settings" />
        <Stack.Screen name="refer" />
        <Stack.Screen name="stats" />
        <Stack.Screen name="wallet" />
        <Stack.Screen name="chatbot" />
        <Stack.Screen name="transfer" />
      </Stack>
    </ThemeProvider>
  );
}
