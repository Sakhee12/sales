import React, { useCallback, useState } from "react";
import { View, Text, StyleSheet, SafeAreaView, ScrollView, RefreshControl, Alert } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import api, { getErrorMessage } from "../../api/api";
import { useAuth } from "../../context/AuthContext";
import { StatCard, Card } from "../../components/Card";
import Button from "../../components/Button";
import colors from "../../theme/colors";

const DeveloperDashboardScreen = ({ navigation }) => {
  const { user, logout } = useAuth();
  const [summary, setSummary] = useState(null);
  const [recentSales, setRecentSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      const [summaryRes, salesRes] = await Promise.all([
        api.get("/sales/summary"),
        api.get("/sales"),
      ]);
      setSummary(summaryRes.data);
      setRecentSales(salesRes.data.sales.slice(0, 5));
    } catch (err) {
      Alert.alert("Error", getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={{ flex: 1 }}
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hello, {user?.name?.split(" ")[0]} 👋</Text>
            <Text style={styles.subGreeting}>Here's your sales activity</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <StatCard label="Today" value={`₹${summary?.daily.total || 0}`} sublabel={`${summary?.daily.count || 0} sales`} color={colors.primary} />
          <StatCard label="This Month" value={`₹${summary?.monthly.total || 0}`} sublabel={`${summary?.monthly.count || 0} sales`} color={colors.secondary} />
        </View>
        <View style={[styles.statsRow, { marginTop: 12 }]}>
          <StatCard label="All Time" value={`₹${summary?.allTime.total || 0}`} sublabel={`${summary?.allTime.count || 0} total sales`} color={colors.accent} />
        </View>

        <Button
          title="+ Add New Sale"
          onPress={() => navigation.navigate("AddSale")}
          style={{ marginTop: 20 }}
        />

        <Text style={styles.sectionTitle}>Recent Sales</Text>
        {recentSales.length === 0 ? (
          <Card style={{ alignItems: "center", paddingVertical: 30 }}>
            <Ionicons name="document-text-outline" size={32} color={colors.textMuted} />
            <Text style={{ color: colors.textMuted, marginTop: 8 }}>No sales recorded yet</Text>
          </Card>
        ) : (
          recentSales.map((sale) => (
            <Card key={sale._id} style={styles.saleCard}>
              <View style={{ flex: 1 }}>
                <Text style={styles.saleCustomer}>{sale.customerName}</Text>
                <Text style={styles.saleProduct}>{sale.product}</Text>
                <Text style={styles.saleDate}>{new Date(sale.saleDate).toLocaleDateString()}</Text>
              </View>
              <Text style={styles.saleAmount}>₹{sale.amount}</Text>
            </Card>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, marginTop: 40 },
  scroll: { padding: 20, paddingBottom: 40 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  greeting: { fontSize: 22, fontWeight: "800", color: colors.text },
  subGreeting: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  statsRow: { flexDirection: "row", gap: 12 },
  sectionTitle: { fontSize: 17, fontWeight: "700", color: colors.text, marginTop: 24, marginBottom: 12 },
  saleCard: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  saleCustomer: { fontSize: 15, fontWeight: "700", color: colors.text },
  saleProduct: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  saleDate: { fontSize: 11, color: colors.textMuted, marginTop: 4 },
  saleAmount: { fontSize: 16, fontWeight: "800", color: colors.success },
});

export default DeveloperDashboardScreen;
