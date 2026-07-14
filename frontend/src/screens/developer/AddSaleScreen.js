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
import api, { getErrorMessage } from "../../api/api";
import Input from "../../components/Input";
import Button from "../../components/Button";
import colors from "../../theme/colors";

const STATUS_OPTIONS = ["completed", "pending", "cancelled"];

const AddSaleScreen = ({ navigation }) => {
  const [customerName, setCustomerName] = useState("");
  const [product, setProduct] = useState("");
  const [amount, setAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!customerName || !product || !amount) {
      Alert.alert("Missing info", "Customer name, product and amount are required.");
      return;
    }
    if (isNaN(Number(amount)) || Number(amount) < 0) {
      Alert.alert("Invalid amount", "Please enter a valid sale amount.");
      return;
    }

    setLoading(true);
    try {
      await api.post("/sales", {
        customerName: customerName.trim(),
        product: product.trim(),
        amount: Number(amount),
        notes: notes.trim(),
      });
      Alert.alert("Success", "Sale record added successfully.", [
        { text: "OK", onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert("Error", getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>Add Sale Record</Text>
          <Text style={styles.subtitle}>Log today's sales activity</Text>

          <Input label="Customer Name" placeholder="e.g. Acme Corp" value={customerName} onChangeText={setCustomerName} />
          <Input label="Product / Service" placeholder="e.g. Premium Plan" value={product} onChangeText={setProduct} />
          <Input label="Amount (₹)" placeholder="0" keyboardType="numeric" value={amount} onChangeText={setAmount} />

          <Input
            label="Notes (optional)"
            placeholder="Any additional details..."
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
            style={{ height: 80, textAlignVertical: "top" }}
          />

          <Button title="Save Sale Record" onPress={handleSubmit} loading={loading} style={{ marginTop: 8 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, marginTop: 40 },
  scroll: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: "800", color: colors.text },
  subtitle: { fontSize: 13, color: colors.textMuted, marginTop: 4, marginBottom: 24 },
  label: { fontSize: 13, fontWeight: "600", color: colors.text, marginBottom: 8 },
  statusRow: { flexDirection: "row", gap: 10, marginBottom: 14 },
  statusChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  statusChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  statusText: { fontSize: 13, color: colors.text, fontWeight: "600" },
  statusTextActive: { color: "#fff" },
});

export default AddSaleScreen;
