const EXPO_PUSH_API_URL = "https://exp.host/--/api/v2/push/send";

type ExpoPushResponse = {
  data?: { status?: "ok" | "error"; message?: string };
  errors?: { message?: string }[];
};

/**
 * Testing-only sender. The Expo Push API currently accepts requests without
 * authentication, so this must be moved to a trusted server before release.
 */
export class ExpoPushNotificationService {
  static async sendPushNotification(
    expoPushToken: string,
    senderName: string,
    message: string,
    conversationId: string,
  ): Promise<void> {
    if (!expoPushToken.startsWith("ExponentPushToken[")) {
      throw new Error("The receiver does not have a valid Expo push token.");
    }

    const response = await fetch(EXPO_PUSH_API_URL, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        to: expoPushToken,
        title: `New message from ${senderName}`,
        body: message,
        sound: "default",
        priority: "high",
        channelId: "default",
        data: { type: "chat-message", conversationId },
      }),
    });

    const result = (await response.json()) as ExpoPushResponse;
    const pushError = result.errors?.[0]?.message || result.data?.message;

    if (!response.ok || result.data?.status === "error" || pushError) {
      throw new Error(pushError || "Expo could not queue the notification.");
    }
  }
}
