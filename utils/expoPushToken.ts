import Constants from "expo-constants";
import * as Notifications from "expo-notifications";
import { doc, updateDoc } from "firebase/firestore";
import { Platform } from "react-native";

import { auth, db } from "../firebaseConfig";

/** Gets this device's Expo push token and saves it on the signed-in user. */
export async function generateAndSaveExpoPushToken(): Promise<string | null> {
  try {
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("default", {
        name: "Default",
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
      });
    }

    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== "granted") {
      console.log("Notification permission was not granted.");
      return null;
    }

    const projectId =
      Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;

    if (!projectId) {
      throw new Error("Missing EAS project ID needed to create an Expo push token.");
    }

    const expoPushToken = (
      await Notifications.getExpoPushTokenAsync({ projectId })
    ).data;

    const currentUser = auth.currentUser;
    if (!currentUser) {
      console.log("No signed-in user; Expo push token was not saved.");
      return expoPushToken;
    }

    await updateDoc(doc(db, "users", currentUser.uid), {
      expoPushToken,
      updatedAt: new Date().toISOString(),
    });

    console.log("Expo push token saved for user:", currentUser.uid);
    return expoPushToken;
  } catch (error) {
    console.error("Error creating or saving Expo push token:", error);
    return null;
  }
}
