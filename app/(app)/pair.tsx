import { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, Alert } from "react-native";
import { useAuth } from "@/hooks/useAuth";
import { useHousehold } from "@/hooks/useHousehold";
import { createHouseholdWithCode, joinHouseholdByCode } from "@/services/pairing";

export default function Pair() {
  const { user } = useAuth();
  const { profile, household } = useHousehold(user?.uid);
  const [code, setCode] = useState("");
  const [generated, setGenerated] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (profile?.householdId && household) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Paired</Text>
        <Text style={styles.subtitle}>
          {household.members.length === 1
            ? "Waiting for your partner to join."
            : `${household.members.length} members in your household.`}
        </Text>
      </View>
    );
  }

  const create = async () => {
    if (!user) return;
    setBusy(true);
    try {
      const { code } = await createHouseholdWithCode(user.uid);
      setGenerated(code);
    } catch (e: any) {
      Alert.alert("Failed", e?.message ?? "Unknown error");
    } finally {
      setBusy(false);
    }
  };

  const join = async () => {
    if (!user || !code) return;
    setBusy(true);
    try {
      await joinHouseholdByCode(user.uid, code.trim().toUpperCase());
    } catch (e: any) {
      Alert.alert("Failed", e?.message ?? "Unknown error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pair with your partner</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Create an invite code</Text>
        <Pressable style={styles.button} onPress={create} disabled={busy}>
          <Text style={styles.buttonText}>{busy ? "…" : "Generate code"}</Text>
        </Pressable>
        {generated && (
          <Text style={styles.code}>{generated}</Text>
        )}
      </View>

      <View style={styles.divider} />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Or join with a code</Text>
        <TextInput
          style={styles.input}
          placeholder="ABC123"
          autoCapitalize="characters"
          value={code}
          onChangeText={setCode}
          maxLength={6}
        />
        <Pressable style={styles.button} onPress={join} disabled={busy || !code}>
          <Text style={styles.buttonText}>Join</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, gap: 16 },
  title: { fontSize: 28, fontWeight: "700", marginTop: 24 },
  subtitle: { fontSize: 16, color: "#666" },
  section: { gap: 12 },
  sectionTitle: { fontSize: 16, fontWeight: "600" },
  input: { borderWidth: 1, borderColor: "#ddd", borderRadius: 10, padding: 14, fontSize: 18, textAlign: "center", letterSpacing: 4 },
  button: { backgroundColor: "#ff5a5f", padding: 14, borderRadius: 10, alignItems: "center" },
  buttonText: { color: "white", fontSize: 16, fontWeight: "600" },
  code: { fontSize: 36, fontWeight: "700", textAlign: "center", letterSpacing: 8, marginTop: 12 },
  divider: { height: 1, backgroundColor: "#eee", marginVertical: 16 },
});
