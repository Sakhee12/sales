import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, SafeAreaView, FlatList, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import api, { getErrorMessage } from "../../api/api";
import { Card } from "../../components/Card";
import colors from "../../theme/colors";

const statusColor = {
  completed: colors.success,
  pending: colors.warning,
  cancelled: colors.danger,
};

const AdminDateHistoryScreen = ({ route, navigation }) => {
  const { dateString } = route.params; // "YYYY-MM-DD"
  const [sales, setSales] = useState([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const formattedDate = new Date(dateString).toLocaleDateString(undefined, {
      weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC'
    });
    navigation.setOptions({ title: formattedDate });
    loadSales();
  }, []);

  const loadSales = async () => {
    try {
      const from = new Date(dateString + 'T00:00:00.000Z').toISOString();
      const to = new Date(dateString + 'T23:59:59.999Z').toISOString();
      
      const res = await api.get(`/admin/sales?from=${from}&to=${to}`);
      setSales(res.data.sales);
      setTotalAmount(res.data.totalAmount);
    } catch (err) {
      Alert.alert("Error", getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }) => (
    <Card style={styles.saleCard}>
      <View style={{ flex: 1 }}>
        <Text style={styles.customer}>{item.customerName}</Text>
        <Text style={styles.product}>{item.product} × {item.quantity}</Text>
        {item.developer && <Text style={styles.developerName}>By: {item.developer.name}</Text>}
        <View style={[styles.statusBadge, { backgroundColor: `${statusColor[item.status]}20` }]}>
          <Text style={[styles.statusText, { color: statusColor[item.status] }]}>{item.status}</Text>
        </View>
      </View>
      <Text style={styles.amount}>₹{item.amount}</Text>
    </Card>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.summaryBar}>
        <View>
          <Text style={styles.totalLabel}>Total Sales: ₹{totalAmount}</Text>
        </View>
        <Text style={styles.recordCount}>{sales.length} records</Text>
      </View>
      <FlatList
        data={sales}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          !loading && (
            <View style={{ alignItems: "center", marginTop: 60 }}>
              <Ionicons name="document-text-outline" size={36} color={colors.textMuted} />
              <Text style={{ color: colors.textMuted, marginTop: 10 }}>No sales records for this date</Text>
            </View>
          )
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  summaryBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  totalLabel: { fontSize: 15, fontWeight: "800", color: colors.primary },
  recordCount: { fontSize: 12, color: colors.textMuted },
  list: { padding: 20, paddingTop: 8 },
  saleCard: { flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
  customer: { fontSize: 15, fontWeight: "700", color: colors.text },
  product: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  developerName: { fontSize: 11, color: colors.textMuted, marginTop: 4 },
  amount: { fontSize: 16, fontWeight: "800", color: colors.success },
  statusBadge: { alignSelf: "flex-start", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, marginTop: 6 },
  statusText: { fontSize: 10, fontWeight: "700", textTransform: "capitalize" },
});

export default AdminDateHistoryScreen;
