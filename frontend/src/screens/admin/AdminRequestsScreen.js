import React, { useCallback, useState } from "react";
import { View, Text, StyleSheet, SafeAreaView, FlatList, Alert, RefreshControl, TouchableOpacity } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import api, { getErrorMessage } from "../../api/api";
import { Card } from "../../components/Card";
import colors from "../../theme/colors";

const AdminRequestsScreen = () => {
  const [requests, setRequests] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);

  const loadRequests = async () => {
    try {
      const res = await api.get("/admin/requests");
      setRequests(res.data.requests);
    } catch (err) {
      Alert.alert("Error", getErrorMessage(err));
    } finally {
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadRequests();
    }, [])
  );

  const handleApprove = async (id) => {
    setActionLoading(id);
    try {
      await api.patch(`/admin/requests/${id}/approve`);
      Alert.alert("Approved", "User access granted.");
      loadRequests();
    } catch (err) {
      Alert.alert("Error", getErrorMessage(err));
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (id) => {
    setActionLoading(id);
    try {
      await api.patch(`/admin/requests/${id}/reject`);
      Alert.alert("Rejected", "User access denied.");
      loadRequests();
    } catch (err) {
      Alert.alert("Error", getErrorMessage(err));
    } finally {
      setActionLoading(null);
    }
  };

  const renderItem = ({ item }) => (
    <Card style={styles.card}>
      <View style={{ flex: 1 }}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.email}>{item.email}</Text>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity 
          style={[styles.actionBtn, { backgroundColor: colors.danger }]} 
          onPress={() => handleReject(item._id || item.id)}
          disabled={actionLoading === (item._id || item.id)}
        >
          <Ionicons name="close" size={16} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.actionBtn, { backgroundColor: colors.success }]} 
          onPress={() => handleApprove(item._id || item.id)}
          disabled={actionLoading === (item._id || item.id)}
        >
          <Ionicons name="checkmark" size={16} color="#fff" />
        </TouchableOpacity>
      </View>
    </Card>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerBar}>
        <Text style={styles.headerTitle}>Access Requests</Text>
      </View>
      <FlatList
        data={requests}
        keyExtractor={(item) => (item._id || item.id).toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadRequests(); }} />}
        ListEmptyComponent={
          <View style={{ alignItems: "center", marginTop: 60 }}>
            <Ionicons name="mail-unread-outline" size={36} color={colors.textMuted} />
            <Text style={{ color: colors.textMuted, marginTop: 10 }}>
              No pending requests.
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
  card: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  name: { fontSize: 15, fontWeight: "700", color: colors.text },
  email: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  actions: { flexDirection: "row", gap: 8 },
  actionBtn: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
});

export default AdminRequestsScreen;
