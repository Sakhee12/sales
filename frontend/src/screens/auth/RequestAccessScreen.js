import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  TouchableOpacity,
} from "react-native";
import { useAuth, getErrorMessage } from "../../context/AuthContext";
import Input from "../../components/Input";
import Button from "../../components/Button";
import colors from "../../theme/colors";

const RequestAccessScreen = ({ navigation }) => {
  const { requestAccess } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    if (!name || !email || !password) {
      Alert.alert("Missing info", "Please fill in all fields.");
      return;
    }
    if (password.length < 6) {
      Alert.alert("Weak password", "Password should be at least 6 characters.");
      return;
    }
    setLoading(true);
    try {
      const res = await requestAccess({ name: name.trim(), email: email.trim(), password });
      Alert.alert("Success", res.message || "Request submitted successfully.");
      navigation.navigate("Login");
    } catch (err) {
      Alert.alert("Request failed", getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>Request Access</Text>
          <Text style={styles.subtitle}>Ask the admin for access to join the user team.</Text>

          <Input label="Full Name" placeholder="John Smith" value={name} onChangeText={setName} />
          <Input
            label="Email"
            placeholder="you@example.com"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
          <Input
            label="Password"
            placeholder="At least 6 characters"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          <Button title="Request Access" onPress={handleSignup} loading={loading} style={{ marginTop: 8 }} />

          <TouchableOpacity onPress={() => navigation.navigate("Login")} style={styles.linkWrap}>
            <Text style={styles.link}>Already have an account? Log In</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, marginTop: 40 },
  scroll: { padding: 24, paddingTop: 40, paddingBottom: 40, flexGrow: 1 },
  title: { fontSize: 26, fontWeight: "800", color: colors.text },
  subtitle: { fontSize: 14, color: colors.textMuted, marginTop: 6, marginBottom: 28, lineHeight: 20 },
  linkWrap: { marginTop: 20, alignItems: "center" },
  link: { color: colors.primary, fontWeight: "600" },
});

export default RequestAccessScreen;
