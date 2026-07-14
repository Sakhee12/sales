import React, { useCallback, useState, useMemo } from "react";
import { View, Text, StyleSheet, SafeAreaView, SectionList, Alert, RefreshControl, TouchableOpacity } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import api, { getErrorMessage } from "../../api/api";
import { Card } from "../../components/Card";
import colors from "../../theme/colors";

const SalesHistoryScreen = () => {
  const [sales, setSales] = useState([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const loadSales = async () => {
    try {
      const res = await api.get("/sales");
      setSales(res.data.sales);
      setTotalAmount(res.data.totalAmount);
    } catch (err) {
      Alert.alert("Error", getErrorMessage(err));
    } finally {
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadSales();
    }, [])
  );

  const groupedSales = useMemo(() => {
    const groups = {};
    sales.forEach(sale => {
      // Use YYYY-MM-DD to group properly in local timezone for the UI
      const dateKey = new Date(sale.saleDate).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
      if (!groups[dateKey]) {
        groups[dateKey] = { total: 0, items: [] };
      }
      groups[dateKey].total += sale.amount;
      groups[dateKey].items.push(sale);
    });
    
    return Object.keys(groups).map(date => ({
      title: date,
      total: groups[date].total,
      data: groups[date].items
    }));
  }, [sales]);

  const handleDelete = (id) => {
    Alert.alert("Delete sale", "Are you sure you want to delete this record?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await api.delete(`/sales/${id}`);
            loadSales();
          } catch (err) {
            Alert.alert("Error", getErrorMessage(err));
          }
        },
      },
    ]);
  };

  const renderItem = ({ item }) => (
    <Card style={styles.saleCard}>
      <View style={{ flex: 1 }}>
        <Text style={styles.customer}>{item.customerName}</Text>
        <Text style={styles.product}>{item.product}</Text>
      </View>
      <View style={{ alignItems: "flex-end", justifyContent: "space-between" }}>
        <Text style={styles.amount}>₹{item.amount}</Text>
        <TouchableOpacity onPress={() => handleDelete(item._id)} style={{ marginTop: 10 }}>
          <Ionicons name="trash-outline" size={18} color={colors.danger} />
        </TouchableOpacity>
      </View>
    </Card>
  );

  const renderSectionHeader = ({ section: { title, total } }) => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={styles.sectionTotal}>₹{total}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerBar}>
        <Text style={styles.headerTitle}>Sales History</Text>
        <Text style={styles.headerTotal}>Total: ₹{totalAmount}</Text>
      </View>
      <SectionList
        sections={groupedSales}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        renderSectionHeader={renderSectionHeader}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadSales(); }} />}
        ListEmptyComponent={
          <View style={{ alignItems: "center", marginTop: 60 }}>
            <Ionicons name="document-text-outline" size={36} color={colors.textMuted} />
            <Text style={{ color: colors.textMuted, marginTop: 10 }}>No sales records yet</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, marginTop: 40 },
  headerBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerTitle: { fontSize: 20, fontWeight: "800", color: colors.text },
  headerTotal: { fontSize: 13, fontWeight: "700", color: colors.primary },
  list: { padding: 20, paddingTop: 8 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.background,
    paddingVertical: 12,
    marginTop: 8,
  },
  sectionTitle: { fontSize: 15, fontWeight: "700", color: colors.text },
  sectionTotal: { fontSize: 14, fontWeight: "700", color: colors.primary },
  saleCard: { flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
  customer: { fontSize: 15, fontWeight: "700", color: colors.text },
  product: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  amount: { fontSize: 16, fontWeight: "800", color: colors.success },
});

export default SalesHistoryScreen;
