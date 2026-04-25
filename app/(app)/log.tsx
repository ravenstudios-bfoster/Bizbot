import { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, Alert } from "react-native";
import { addDoc, collection } from "firebase/firestore";
import { db } from "@/firebase/config";
import { useAuth } from "@/hooks/useAuth";
import { useHousehold } from "@/hooks/useHousehold";

export default function Log() {
  const { user } = useAuth();
  const { household } = useHousehold(user?.uid);
  const [name, setName] = useState("");
  const [cuisine, setCuisine] = useState("");
  const [busy, setBusy] = useState(false);

  if (!household) {
    return (
      <View style={styles.container}>
        <Text style={styles.empty}>Pair up first to log meals.</Text>
      </View>
    );
  }

  const submit = async () => {
    if (!user || !name) return;
    setBusy(true);
    try {
      await addDoc(collection(db, "households", household.id, "meals"), {
        restaurantName: name.trim(),
        cuisine: cuisine.trim() || null,
        eatenAt: Date.now(),
        eatenBy: [user.uid],
        source: "manual",
      });
      setName("");
      setCuisine("");
      Alert.alert("Saved", "Meal logged.");
    } catch (e: any) {
      Alert.alert("Failed", e?.message ?? "Unknown error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Log a meal</Text>
      <TextInput style={styles.input} placeholder="Restaurant name" value={name} onChangeText={setName} />
      <TextInput style={styles.input} placeholder="Cuisine (optional)" value={cuisine} onChangeText={setCuisine} />
      <Pressable style={styles.button} onPress={submit} disabled={busy || !name}>
        <Text style={styles.buttonText}>{busy ? "Saving…" : "Save"}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, gap: 12 },
  title: { fontSize: 28, fontWeight: "700", marginTop: 24, marginBottom: 12 },
  input: { borderWidth: 1, borderColor: "#ddd", borderRadius: 10, padding: 14, fontSize: 16 },
  button: { backgroundColor: "#ff5a5f", padding: 14, borderRadius: 10, alignItems: "center", marginTop: 12 },
  buttonText: { color: "white", fontSize: 16, fontWeight: "600" },
  empty: { fontSize: 16, color: "#666", textAlign: "center", marginTop: 32 },
});
