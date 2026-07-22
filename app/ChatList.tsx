import { useRouter } from "expo-router";
import { collection, onSnapshot } from "firebase/firestore";
import { MessageSquare, Search, User } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { auth, db } from "../firebaseConfig";

type ChatUser = {
  id: string;
  name: string;
  email?: string;
};

const ChatList: React.FC = () => {
  const router = useRouter();
  const [users, setUsers] = useState<ChatUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentUserId = auth.currentUser?.uid;
    const unsubscribe = onSnapshot(
      collection(db, "users"),
      (snapshot) => {
        const firestoreUsers = snapshot.docs
          .filter((userDoc) => userDoc.id !== currentUserId)
          .map((userDoc) => {
            const data = userDoc.data();
            return {
              id: userDoc.id,
              name: data.name || data.email || "Unnamed user",
              email: data.email,
            };
          });

        setUsers(firestoreUsers);
        setLoading(false);
      },
      (error) => {
        console.error("Unable to load Firestore users:", error);
        setLoading(false);
      },
    );

    return unsubscribe;
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Messages</Text>
        <TouchableOpacity style={styles.iconButton}>
          <MessageSquare size={24} color="#475569" />
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchWrapper}>
          <Search size={20} color="#94a3b8" style={styles.searchIcon} />
          <TextInput
            placeholder="Search chats..."
            placeholderTextColor="#94a3b8"
            style={styles.searchInput}
          />
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2563eb" />
        </View>
      ) : (
        <FlatList
          data={users}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              No other users found. Create or sign in with another account.
            </Text>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.chatItem}
              onPress={() => {
                router.push({
                  pathname: "/chat/[id]",
                  params: { id: item.id, name: item.name },
                });
              }}
            >
              <View style={styles.userInfo}>
                <View style={styles.avatar}>
                  <User size={24} color="#ffffff" />
                </View>
                <View style={styles.textContainer}>
                  <Text style={styles.userName} numberOfLines={1}>
                    {item.name}
                  </Text>
                  <Text style={styles.lastMessage} numberOfLines={1}>
                    {item.email || "Tap to start a conversation"}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
};

export default ChatList;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  } as ViewStyle,
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  } as ViewStyle,
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1e293b",
    letterSpacing: 0.5,
  } as TextStyle,
  iconButton: {
    padding: 8,
    backgroundColor: "#f8fafc",
    borderRadius: 50,
  } as ViewStyle,
  searchContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  } as ViewStyle,
  searchWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f1f5f9",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
  } as ViewStyle,
  searchIcon: {
    marginRight: 8,
  } as ViewStyle,
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: "#334155",
  } as TextStyle,
  loadingContainer: {
    paddingVertical: 24,
    alignItems: "center",
  } as ViewStyle,
  emptyText: {
    color: "#64748b",
    textAlign: "center",
    paddingHorizontal: 24,
    paddingTop: 32,
  } as TextStyle,
  chatItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#f8fafc",
  } as ViewStyle,
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  } as ViewStyle,
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#2563eb",
    justifyContent: "center",
    alignItems: "center",
  } as ViewStyle,
  textContainer: {
    marginLeft: 12,
    flex: 1,
  } as ViewStyle,
  userName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#0f172a",
    marginBottom: 3,
  } as TextStyle,
  lastMessage: {
    fontSize: 14,
    color: "#64748b",
  } as TextStyle,
});
