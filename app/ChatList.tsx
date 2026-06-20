import React from "react";
import {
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
// FIXED: Expo Router se dynamic routing handle karne ke liye useRouter import kiya
import { useRouter } from "expo-router";
import { MessageSquare, Search, User } from "lucide-react-native";

// Dummy data for chats
const dummyChats = [
  {
    id: "1",
    name: "Ali Ahmed",
    lastMessage: "Kahan ho bhai? Code check kiya?",
    time: "12:30 PM",
    unread: 2,
  },
  {
    id: "2",
    name: "Zainab Khan",
    lastMessage: "Zabardast UI design hai! 🔥",
    time: "11:15 AM",
    unread: 0,
  },
  {
    id: "3",
    name: "Bilal Asif",
    lastMessage: "AoA, meeting kab hai?",
    time: "Yesterday",
    unread: 1,
  },
];

const ChatList: React.FC = () => {
  // FIXED: Navigation trigger karne ke liye useRouter hook initialize kiya
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Messages</Text>
        <TouchableOpacity style={styles.iconButton}>
          <MessageSquare size={24} color="#475569" />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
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

      {/* Chat List using Mobile FlatList */}
      <FlatList
        data={dummyChats}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.chatItem}
            // FIXED: Ab card par click karne se user standard Dynamic Route par safely move ho jayega
            onPress={() => {
              router.push({
                pathname: "/chat/[id]", // Yeh aapke 'chat' folder ke andar '[id].tsx' file ko point kar raha hai
                params: { id: item.id, name: item.name }, // Id aur name dono parameters child screen ko pass ho rahe hain
              });
            }}
          >
            {/* User Avatar & Info */}
            <View style={styles.userInfo}>
              <View style={styles.avatar}>
                <User size={24} color="#ffffff" />
              </View>
              <View style={styles.textContainer}>
                <Text style={styles.userName} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.lastMessage} numberOfLines={1}>
                  {item.lastMessage}
                </Text>
              </View>
            </View>

            {/* Time & Badges */}
            <View style={styles.metaInfo}>
              <Text style={styles.timeText}>{item.time}</Text>
              {item.unread > 0 ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{item.unread}</Text>
                </View>
              ) : null}
            </View>
          </TouchableOpacity>
        )}
      />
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
  chatItem: {
    flexDirection: "row",
    justifyContent: "space-between",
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
  metaInfo: {
    alignItems: "flex-end",
    marginLeft: 8,
  } as ViewStyle,
  timeText: {
    fontSize: 12,
    color: "#94a3b8",
    marginBottom: 6,
  } as TextStyle,
  badge: {
    backgroundColor: "#2563eb",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
    minWidth: 20,
    justifyContent: "center",
    alignItems: "center",
  } as ViewStyle,
  badgeText: {
    color: "#ffffff",
    fontSize: 11,
    fontWeight: "bold",
  } as TextStyle,
});
