import React from "react";
import { View, Text, StyleSheet } from "react-native";
import colors from "../theme/colors";

export const Card = ({ children, style }) => <View style={[styles.card, style]}>{children}</View>;

export const StatCard = ({ label, value, sublabel, color = colors.primary }) => (
  <View style={[styles.statCard, { borderLeftColor: color }]}>
    <Text style={styles.statLabel}>{label}</Text>
    <Text style={[styles.statValue, { color }]}>{value}</Text>
    {sublabel ? <Text style={styles.statSub}>{sublabel}</Text> : null}
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  statCard: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 16,
    borderLeftWidth: 4,
    flex: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  statLabel: { fontSize: 12, color: colors.textMuted, fontWeight: "600", marginBottom: 6 },
  statValue: { fontSize: 22, fontWeight: "800" },
  statSub: { fontSize: 11, color: colors.textMuted, marginTop: 4 },
});
