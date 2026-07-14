import React, { useCallback, useState } from "react";
import { View, Text, StyleSheet, SafeAreaView, ScrollView, RefreshControl, Alert, TouchableOpacity } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import api, { getErrorMessage } from "../../api/api";
import { useAuth } from "../../context/AuthContext";
import { StatCard, Card } from "../../components/Card";
import { Calendar } from "react-native-calendars";
import colors from "../../theme/colors";

const AdminDashboardScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      const res = await api.get("/admin/dashboard");
      setData(res.data);
    } catch (err) {
      Alert.alert("Error", getErrorMessage(err));
    } finally {
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={{ flex: 1 }}
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadData(); }} />}
      >
        <Text style={styles.greeting}>Team Overview</Text>
        <Text style={styles.subGreeting}>Welcome back, {user?.name?.split(" ")[0]}</Text>

        <View style={styles.statsRow}>
          <StatCard label="Today" value={`₹${data?.daily.total || 0}`} sublabel={`${data?.daily.count || 0} sales`} color={colors.primary} />
          <StatCard label="This Month" value={`₹${data?.monthly.total || 0}`} sublabel={`${data?.monthly.count || 0} sales`} color={colors.secondary} />
        </View>
        <View style={[styles.statsRow, { marginTop: 12 }]}>
          <StatCard label="All Time" value={`₹${data?.allTime.total || 0}`} sublabel={`${data?.allTime.count || 0} sales`} color={colors.accent} />
          <StatCard label="Users" value={data?.developerCount ?? 0} sublabel="on your team" color={colors.success} />
        </View>

        <Text style={styles.sectionTitle}>Today's Activity by User</Text>
        {!data?.todayByDeveloper || data.todayByDeveloper.length === 0 ? (
          <Card style={{ alignItems: "center", paddingVertical: 30 }}>
            <Ionicons name="stats-chart-outline" size={32} color={colors.textMuted} />
            <Text style={{ color: colors.textMuted, marginTop: 8 }}>No sales recorded today yet</Text>
          </Card>
        ) : (
          data.todayByDeveloper.map((dev) => (
            <TouchableOpacity
              key={dev.developerId}
              activeOpacity={0.85}
              onPress={() => navigation.navigate("Team", {
                screen: "DeveloperDetail",
                params: { developer: { id: dev.developerId, name: dev.name, email: dev.email } }
              })}
            >
              <Card style={styles.devCard}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.devName}>{dev.name}</Text>
                  <Text style={styles.devEmail}>{dev.email}</Text>
                </View>
                <View style={{ alignItems: "flex-end" }}>
                  <Text style={styles.devAmount}>₹{dev.total}</Text>
                  <Text style={styles.devCount}>{dev.count} sales</Text>
                </View>
              </Card>
            </TouchableOpacity>
          ))
        )}
        <Text style={styles.sectionTitle}>Total Sales by Date</Text>
        <Card style={{ padding: 0, overflow: "hidden", marginBottom: 20 }}>
          <Calendar
            markedDates={
              data?.salesByDate?.reduce((acc, day) => {
                acc[day._id] = { marked: true, dotColor: colors.primary };
                return acc;
              }, {}) || {}
            }
            onDayPress={(day) => {
              navigation.navigate("Overview", {
                screen: "DateHistory",
                params: { dateString: day.dateString }
              });
            }}
            theme={{
              todayTextColor: colors.primary,
              arrowColor: colors.primary,
              dotColor: colors.primary,
            }}
          />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, marginTop: 40 },
  scroll: { padding: 20, paddingBottom: 40 },
  greeting: { fontSize: 22, fontWeight: "800", color: colors.text },
  subGreeting: { fontSize: 13, color: colors.textMuted, marginTop: 2, marginBottom: 20 },
  statsRow: { flexDirection: "row", gap: 12 },
  sectionTitle: { fontSize: 17, fontWeight: "700", color: colors.text, marginTop: 24, marginBottom: 12 },
  devCard: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  devName: { fontSize: 15, fontWeight: "700", color: colors.text },
  devEmail: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  devAmount: { fontSize: 16, fontWeight: "800", color: colors.success },
  devCount: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
});

export default AdminDashboardScreen;
