import React from "react";
import { View, Text, StyleSheet, SafeAreaView, Alert, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../context/AuthContext";
import { Card } from "../../components/Card";
import Button from "../../components/Button";
import colors from "../../theme/colors";

const ProfileScreen = () => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert("Log Out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Log Out", style: "destructive", onPress: logout },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.scroll}>
        <View style={styles.avatarWrap}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.name?.charAt(0)?.toUpperCase()}</Text>
          </View>
          <Text style={styles.name}>{user?.name}</Text>
          <Text style={styles.email}>{user?.email}</Text>
          <View style={styles.roleBadge}>
            <Ionicons name={user?.role === "admin" ? "shield-checkmark" : "person"} size={14} color={colors.primary} />
            <Text style={styles.roleText}>{user?.role === "admin" ? "Admin" : "User"}</Text>
          </View>
        </View>

        {user?.role === "admin" && user?.adminKey ? (
          <Card style={{ marginTop: 24 }}>
            <Text style={styles.cardTitle}>Your Team Invite Key</Text>
            <Text style={styles.cardDesc}>Share this key with users so they can join your team.</Text>
            <View style={styles.keyBox}>
              <Text style={styles.keyText}>{user.adminKey}</Text>
            </View>
          </Card>
        ) : null}

        <Button title="Log Out" variant="danger" onPress={handleLogout} style={{ marginTop: 28 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, marginTop: 40 },
  scroll: { padding: 24, paddingBottom: 60 },
  avatarWrap: { alignItems: "center", marginTop: 20 },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { color: "#fff", fontSize: 32, fontWeight: "800" },
  name: { fontSize: 20, fontWeight: "800", color: colors.text, marginTop: 12 },
  email: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  roleBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
    backgroundColor: `${colors.primary}15`,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  roleText: { color: colors.primary, fontWeight: "700", fontSize: 12 },
  cardTitle: { fontSize: 15, fontWeight: "700", color: colors.text },
  cardDesc: { fontSize: 12, color: colors.textMuted, marginTop: 4, lineHeight: 17 },
  keyBox: {
    backgroundColor: colors.background,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: "dashed",
  },
  keyText: { fontSize: 18, fontWeight: "800", color: colors.primary, letterSpacing: 1 },
});

export default ProfileScreen;
