import React, { useCallback, useState } from "react";
import { View, Text, StyleSheet, SafeAreaView, FlatList, Alert, RefreshControl, TouchableOpacity, Switch } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import api, { getErrorMessage } from "../../api/api";
import { Card } from "../../components/Card";
import colors from "../../theme/colors";

const DevelopersScreen = ({ navigation }) => {
  const [developers, setDevelopers] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadDevelopers = async () => {
    try {
      const res = await api.get("/admin/developers");
      setDevelopers(res.data.developers);
    } catch (err) {
      Alert.alert("Error", getErrorMessage(err));
    } finally {
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadDevelopers();
    }, [])
  );

  const toggleActive = async (dev) => {
    try {
      await api.patch(`/admin/developers/${dev.id}/toggle-active`);
      loadDevelopers();
    } catch (err) {
      Alert.alert("Error", getErrorMessage(err));
    }
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity onPress={() => navigation.navigate("DeveloperDetail", { developer: item })} activeOpacity={0.85}>
      <Card style={styles.devCard}>
        <View style={{ flex: 1 }}>
          <Text style={styles.devName}>{item.name}</Text>
          <Text style={styles.devEmail}>{item.email}</Text>
          <Text style={styles.devStats}>
            ₹{item.totalSales} total · {item.totalRecords} records
          </Text>
        </View>
        <View style={{ alignItems: "center" }}>
          <Switch value={item.isActive} onValueChange={() => toggleActive(item)} trackColor={{ true: colors.success }} />
          <Text style={styles.statusLabel}>{item.isActive ? "Active" : "Inactive"}</Text>
        </View>
      </Card>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerBar}>
        <Text style={styles.headerTitle}>Your Team</Text>
      </View>
      <FlatList
        data={developers}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadDevelopers(); }} />}
        ListEmptyComponent={
          <View style={{ alignItems: "center", marginTop: 60 }}>
            <Ionicons name="people-outline" size={36} color={colors.textMuted} />
            <Text style={{ color: colors.textMuted, marginTop: 10 }}>
              No users yet.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, marginTop: 40 },
  headerBar: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
  headerTitle: { fontSize: 20, fontWeight: "800", color: colors.text },
  list: { padding: 20, paddingTop: 8 },
  devCard: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  devName: { fontSize: 15, fontWeight: "700", color: colors.text },
  devEmail: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  devStats: { fontSize: 12, color: colors.primary, marginTop: 6, fontWeight: "600" },
  statusLabel: { fontSize: 10, color: colors.textMuted, marginTop: 2 },
});

export default DevelopersScreen;
