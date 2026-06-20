import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Stack } from "expo-router";
import React, { useEffect } from "react";
import { Alert, Platform } from "react-native";
import "react-native-reanimated";

import { useColorScheme } from "@/hooks/use-color-scheme";

// 1. Notification configure karein taake app khuli ho tab bhi top par popup aaye
// FIXED: Nayi properties (shouldShowBanner aur shouldShowList) add kar di hain taake TypeScript error khatam ho jaye
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true, // Notification popup screen ke upar se neche drop hoga
    shouldShowList: true, // Notification notification tray/history me bhi save hogi
  }),
});

export default function RootLayout() {
  const colorScheme = useColorScheme();

  // FastAPI IP Configuration (Android Emulator ke liye standard yehi hota hai)
  const BACKEND_URL =
    Platform.OS === "android"
      ? "http://10.0.2.2:8000"
      : "http://localhost:8000";

  useEffect(() => {
    // 2. App start hote hi token mangna aur backend par bheinja
    registerForPushNotificationsAsync().then((token) => {
      if (token) {
        console.log("=== EXPO DEVICE TOKEN ===", token);
        sendTokenToBackend(token);
      }
    });
  }, []);

  // FastAPI Endpoint par Token register karne ka function
  const sendTokenToBackend = async (token: string) => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/register-token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: "user_ali_123", // Real app me login user ki id aayegi
          fcm_token: token,
        }),
      });
      const resData = await response.json();
      console.log("=== FASTAPI BACKEND RESPONSE ===", resData);
    } catch (error) {
      console.error("FastAPI integration failed:", error);
    }
  };

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="Signin" options={{ headerShown: false }} />
        <Stack.Screen name="SignUp" options={{ headerShown: false }} />
        <Stack.Screen name="ChatList" options={{ headerShown: false }} />
        <Stack.Screen name="chat/[id]" options={{ headerShown: false }} />
      </Stack>
    </ThemeProvider>
  );
}

// 3. Native permissions aur push token nikalne ki helper logic
async function registerForPushNotificationsAsync() {
  let token;

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#FF231F7C",
    });
  }

  if (Device.isDevice || Platform.OS === "android") {
    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== "granted") {
      Alert.alert(
        "Permission Error",
        "Failed to get push token for push notification!",
      );
      return;
    }

    // Core token generation sequence
    token = (await Notifications.getDevicePushTokenAsync()).data;
  } else {
    Alert.alert(
      "Simulation Warning",
      "Must use physical device for iOS Push Notifications",
    );
  }

  return token;
}
