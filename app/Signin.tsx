import React, { useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";
// FIXED: Deprecated SafeAreaView ko modern hook/component se replace kiya
import { useRouter } from "expo-router";
import { Eye, EyeOff, Lock, LogIn, Mail } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Firebase imports
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebaseConfig";

// Expo Push Utility
import { generateAndSaveExpoPushToken } from "../utils/expoPushToken";

const Signin: React.FC = () => {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setError("");

    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);

    try {
      // Firebase Auth ke zariye real login process
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password,
      );
      const user = userCredential.user;

      // Generate and save this device's Expo push token after sign-in.
      const freshToken = await generateAndSaveExpoPushToken();
      if (!freshToken) {
        console.log("Expo push token generation failed on Sign In");
      }

      setLoading(false);
      console.log("Logged in user UID:", user.uid);

      // Successfully login hone par Chat List screen par redirect
      router.replace("/ChatList");
    } catch (err: any) {
      setLoading(false);
      // Firebase errors ko clean user message me convert karna
      if (
        err.code === "auth/invalid-credential" ||
        err.code === "auth/user-not-found" ||
        err.code === "auth/wrong-password"
      ) {
        setError("Invalid email or password.");
      } else if (err.code === "auth/invalid-email") {
        setError("Please enter a valid email address.");
      } else {
        setError(err.message || "An error occurred during sign in.");
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        {/* App Logo & Title */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <LogIn size={32} color="#ffffff" />
          </View>
          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>Sign in to continue chatting</Text>
        </View>

        {/* Error Alert */}
        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {/* Form */}
        <View style={styles.form}>
          {/* Email Input */}
          <Text style={styles.label}>Email Address</Text>
          <View style={styles.inputContainer}>
            <Mail size={20} color="#94a3b8" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="you@example.com"
              placeholderTextColor="#94a3b8"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
          </View>

          {/* Password Input */}
          <Text style={styles.label}>Password</Text>
          <View style={styles.inputContainer}>
            <Lock size={20} color="#94a3b8" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor="#94a3b8"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              value={password}
              onChangeText={setPassword}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              {showPassword ? (
                <EyeOff size={20} color="#94a3b8" />
              ) : (
                <Eye size={20} color="#94a3b8" />
              )}
            </TouchableOpacity>
          </View>

          {/* Forgot Password */}
          <TouchableOpacity style={styles.forgotBtn}>
            <Text style={styles.forgotText}>Forgot Password?</Text>
          </TouchableOpacity>

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.button, loading && { opacity: 0.7 }]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <View style={styles.buttonContent}>
                <Text style={styles.buttonText}>Sign In</Text>
                <LogIn size={18} color="#ffffff" style={{ marginLeft: 8 }} />
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Dont have an account? </Text>
          <TouchableOpacity onPress={() => router.push("/SignUp")}>
            <Text style={styles.footerLink}>Sign Up</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default Signin;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
    justifyContent: "center",
    paddingHorizontal: 24,
  } as ViewStyle,
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 24,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 15,
    elevation: 2,
  } as ViewStyle,
  header: { alignItems: "center", marginBottom: 24 } as ViewStyle,
  logoContainer: {
    width: 64,
    height: 64,
    backgroundColor: "#2563eb",
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  } as ViewStyle,
  title: { fontSize: 24, fontWeight: "bold", color: "#1e293b" } as TextStyle,
  subtitle: { fontSize: 14, color: "#94a3b8", marginTop: 4 } as TextStyle,
  errorBox: {
    backgroundColor: "#fef2f2",
    borderColor: "#fee2e2",
    borderWidth: 1,
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
  } as ViewStyle,
  errorText: { color: "#dc2626", fontSize: 14 } as TextStyle,
  form: { rowGap: 12 } as ViewStyle,
  label: {
    fontSize: 12,
    fontWeight: "600",
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 4,
  } as TextStyle,
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 50,
    marginBottom: 12,
  } as ViewStyle,
  inputIcon: { marginRight: 10 } as ViewStyle,
  input: { flex: 1, fontSize: 14, color: "#334155" } as TextStyle,
  forgotBtn: { alignSelf: "flex-end", marginBottom: 16 } as ViewStyle,
  forgotText: {
    color: "#2563eb",
    fontSize: 12,
    fontWeight: "500",
  } as TextStyle,
  button: {
    backgroundColor: "#2563eb",
    height: 50,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
  } as ViewStyle,
  buttonContent: { flexDirection: "row", alignItems: "center" } as ViewStyle,
  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  } as TextStyle,
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 24,
  } as ViewStyle,
  footerText: { color: "#64748b", fontSize: 14 } as TextStyle,
  footerLink: {
    color: "#2563eb",
    fontWeight: "600",
    fontSize: 14,
  } as TextStyle,
});
