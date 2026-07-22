import { useLocalSearchParams, useRouter } from "expo-router";
import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";
import { ArrowLeft, Paperclip, Send, Smile, User } from "lucide-react-native";
import React, { useEffect, useMemo, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { auth, db } from "../../firebaseConfig";
import { ExpoPushNotificationService } from "../../utils/ExpoPushNotificationService";

type ChatMessage = {
  id: string;
  text: string;
  isMe: boolean;
  time: string;
};

const formatTime = (timestamp: number) =>
  new Date(timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

const ChatDetail: React.FC = () => {
  const router = useRouter();
  const { id, name } = useLocalSearchParams<{ id: string; name: string }>();
  const currentUserId = auth.currentUser?.uid;
  const conversationId = useMemo(() => {
    if (!currentUserId || !id) return null;
    return [currentUserId, id].sort().join("_");
  }, [currentUserId, id]);

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [receiverUserDoc, setReceiverUserDoc] = useState<{
    name?: string;
    expoPushToken?: string;
  } | null>(null);

  useEffect(() => {
    if (!id) return;

    return onSnapshot(
      doc(db, "users", id),
      (snapshot) => {
        if (snapshot.exists()) {
          setReceiverUserDoc(snapshot.data());
        }
      },
      (error) => console.error("Unable to load receiver:", error),
    );
  }, [id]);

  useEffect(() => {
    if (!conversationId || !currentUserId) {
      setMessages([]);
      return;
    }

    const messagesQuery = query(
      collection(db, "chats", conversationId, "messages"),
      orderBy("createdAtMillis", "asc"),
    );

    return onSnapshot(
      messagesQuery,
      (snapshot) => {
        setMessages(
          snapshot.docs.map((messageDoc) => {
            const data = messageDoc.data();
            const createdAtMillis = data.createdAtMillis || Date.now();
            return {
              id: messageDoc.id,
              text: data.text || "",
              isMe: data.senderId === currentUserId,
              time: formatTime(createdAtMillis),
            };
          }),
        );
      },
      (error) => console.error("Unable to load chat messages:", error),
    );
  }, [conversationId, currentUserId]);

  const handleSendMessage = async () => {
    const textMessage = message.trim();
    if (!textMessage || !conversationId || !currentUserId) return;

    try {
      await addDoc(collection(db, "chats", conversationId, "messages"), {
        text: textMessage,
        senderId: currentUserId,
        recipientId: id,
        createdAt: serverTimestamp(),
        createdAtMillis: Date.now(),
      });
      setMessage("");

      const receiverToken = receiverUserDoc?.expoPushToken;
      if (!receiverToken) {
        console.log("Receiver has not enabled Expo notifications yet.");
        return;
      }

      await ExpoPushNotificationService.sendPushNotification(
        receiverToken,
        auth.currentUser?.email || "Someone",
        textMessage,
        conversationId,
      );
      console.log("Expo test notification queued successfully.");
    } catch (error) {
      console.error("Unable to send message or notification:", error);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.innerContainer}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <ArrowLeft size={24} color="#334155" />
            </TouchableOpacity>
            <View style={styles.avatar}>
              <User size={20} color="#ffffff" />
            </View>
            <View>
              <Text style={styles.userName} numberOfLines={1}>
                {receiverUserDoc?.name || name || "User Chat"}
              </Text>
              <Text style={styles.onlineStatus}>Chat</Text>
            </View>
          </View>
        </View>

        <FlatList
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messagesList}
          ListEmptyComponent={<Text style={styles.emptyText}>No messages yet.</Text>}
          renderItem={({ item }) => (
            <View
              style={[
                styles.messageRow,
                item.isMe ? styles.myMessageRow : styles.theirMessageRow,
              ]}
            >
              <View style={[styles.bubble, item.isMe ? styles.myBubble : styles.theirBubble]}>
                <Text style={[styles.messageText, item.isMe ? styles.myText : styles.theirText]}>
                  {item.text}
                </Text>
              </View>
              <Text style={styles.timeText}>{item.time}</Text>
            </View>
          )}
        />

        <View style={styles.inputBar}>
          <TouchableOpacity style={styles.iconButton}>
            <Paperclip size={22} color="#94a3b8" />
          </TouchableOpacity>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Type a message..."
              placeholderTextColor="#94a3b8"
              value={message}
              onChangeText={setMessage}
              multiline
            />
            <TouchableOpacity style={styles.inlineIconButton}>
              <Smile size={22} color="#94a3b8" />
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={styles.sendButton} onPress={handleSendMessage}>
            <Send size={18} color="#ffffff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ChatDetail;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc" } as ViewStyle,
  innerContainer: { flex: 1 } as ViewStyle,
  header: {
    height: 64,
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
  } as ViewStyle,
  headerLeft: { flexDirection: "row", alignItems: "center" } as ViewStyle,
  backButton: { padding: 4, marginRight: 8 } as ViewStyle,
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#2563eb",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  } as ViewStyle,
  userName: { fontSize: 16, fontWeight: "600", color: "#1e293b" } as TextStyle,
  onlineStatus: { fontSize: 12, color: "#22c55e", fontWeight: "500", marginTop: 1 } as TextStyle,
  messagesList: { padding: 16, rowGap: 16, flexGrow: 1 } as ViewStyle,
  emptyText: { color: "#94a3b8", textAlign: "center", marginTop: 24 } as TextStyle,
  messageRow: { maxWidth: "75%", flexDirection: "column" } as ViewStyle,
  myMessageRow: { alignSelf: "flex-end", alignItems: "flex-end" } as ViewStyle,
  theirMessageRow: { alignSelf: "flex-start", alignItems: "flex-start" } as ViewStyle,
  bubble: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 16 } as ViewStyle,
  myBubble: { backgroundColor: "#2563eb", borderBottomRightRadius: 2 } as ViewStyle,
  theirBubble: {
    backgroundColor: "#ffffff",
    borderBottomLeftRadius: 2,
    borderWidth: 1,
    borderColor: "#f1f5f9",
  } as ViewStyle,
  messageText: { fontSize: 15, lineHeight: 20 } as TextStyle,
  myText: { color: "#ffffff" } as TextStyle,
  theirText: { color: "#334155" } as TextStyle,
  timeText: { fontSize: 10, color: "#94a3b8", marginTop: 4, paddingHorizontal: 4 } as TextStyle,
  inputBar: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#ffffff",
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
    flexDirection: "row",
    alignItems: "center",
    columnGap: 8,
  } as ViewStyle,
  iconButton: { padding: 8 } as ViewStyle,
  inputWrapper: {
    flex: 1,
    backgroundColor: "#f1f5f9",
    borderRadius: 24,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    minHeight: 40,
    maxHeight: 100,
  } as ViewStyle,
  input: { flex: 1, fontSize: 15, color: "#334155", paddingVertical: 8 } as TextStyle,
  inlineIconButton: { padding: 4, marginLeft: 4 } as ViewStyle,
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#2563eb",
    justifyContent: "center",
    alignItems: "center",
  } as ViewStyle,
});
