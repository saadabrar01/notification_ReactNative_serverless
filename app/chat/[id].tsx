import React, { useState } from "react";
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
// FIXED: Expo Router ke hooks dynamic routing parameters read karne ke liye
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, Paperclip, Send, Smile, User } from "lucide-react-native";

const dummyMessages = [
  { id: "1", text: "AoA, kya haal hai?", isMe: false, time: "12:00 PM" },
  {
    id: "2",
    text: "WaSalam, ma theek hoon. Aap batao?",
    isMe: true,
    time: "12:01 PM",
  },
  {
    id: "3",
    text: "App ka .tsx UI design kaisa lag raha hai?",
    isMe: false,
    time: "12:02 PM",
  },
  {
    id: "4",
    text: "Zabardast! Ekdum clean aur component structure perfect hai. 🚀",
    isMe: true,
    time: "12:03 PM",
  },
];

const ChatDetail: React.FC = () => {
  const router = useRouter();

  // FIXED: Yeh hook automatic pichli screen se "id" aur "name" nikal lega
  const { id, name } = useLocalSearchParams<{ id: string; name: string }>();

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState(dummyMessages);

  const handleSendMessage = () => {
    if (message.trim() === "") return;

    const newMessage = {
      id: Date.now().toString(),
      text: message,
      isMe: true,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setMessages([...messages, newMessage]);
    setMessage("");
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.innerContainer}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        {/* Header Bar */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.backButton}
            >
              <ArrowLeft size={24} color="#334155" />
            </TouchableOpacity>

            <View style={styles.avatar}>
              <User size={20} color="#ffffff" />
            </View>

            <View>
              {/* FIXED: Dynamic Name display jo click kiye gaye user ka hoga */}
              <Text style={styles.userName} numberOfLines={1}>
                {name || "User Chat"}
              </Text>
              <Text style={styles.onlineStatus}>Online (ID: {id})</Text>
            </View>
          </View>
        </View>

        {/* Messages Chat Area */}
        <FlatList
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messagesList}
          renderItem={({ item }) => (
            <View
              style={[
                styles.messageRow,
                item.isMe ? styles.myMessageRow : styles.theirMessageRow,
              ]}
            >
              <View
                style={[
                  styles.bubble,
                  item.isMe ? styles.myBubble : styles.theirBubble,
                ]}
              >
                <Text
                  style={[
                    styles.messageText,
                    item.isMe ? styles.myText : styles.theirText,
                  ]}
                >
                  {item.text}
                </Text>
              </View>
              <Text style={styles.timeText}>{item.time}</Text>
            </View>
          )}
        />

        {/* Input Bar */}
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

          <TouchableOpacity
            style={styles.sendButton}
            onPress={handleSendMessage}
          >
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
  onlineStatus: {
    fontSize: 12,
    color: "#22c55e",
    fontWeight: "500",
    marginTop: 1,
  } as TextStyle,
  messagesList: { padding: 16, rowGap: 16 } as ViewStyle,
  messageRow: { maxWidth: "75%", flexDirection: "column" } as ViewStyle,
  myMessageRow: { alignSelf: "flex-end", alignItems: "flex-end" } as ViewStyle,
  theirMessageRow: {
    alignSelf: "flex-start",
    alignItems: "flex-start",
  } as ViewStyle,
  bubble: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
  } as ViewStyle,
  myBubble: {
    backgroundColor: "#2563eb",
    borderBottomRightRadius: 2,
  } as ViewStyle,
  theirBubble: {
    backgroundColor: "#ffffff",
    borderBottomLeftRadius: 2,
    borderWidth: 1,
    borderColor: "#f1f5f9",
  } as ViewStyle,
  messageText: { fontSize: 15, lineHeight: 20 } as TextStyle,
  myText: { color: "#ffffff" } as TextStyle,
  theirText: { color: "#334155" } as TextStyle,
  timeText: {
    fontSize: 10,
    color: "#94a3b8",
    marginTop: 4,
    paddingHorizontal: 4,
  } as TextStyle,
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
  input: {
    flex: 1,
    fontSize: 15,
    color: "#334155",
    paddingVertical: 8,
  } as TextStyle,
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
