import { useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from "react-native";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { db } from "@/firebase/config";
import { useAuth } from "@/hooks/useAuth";
import { useHousehold } from "@/hooks/useHousehold";
import type { Meal } from "@/types";

export default function History() {
  const { user } = useAuth();
  const { household } = useHousehold(user?.uid);
  const [meals, setMeals] = useState<Meal[] | null>(null);

  useEffect(() => {
    if (!household) return;
    const q = query(
      collection(db, "households", household.id, "meals"),
      orderBy("eatenAt", "desc")
    );
    const unsub = onSnapshot(q, (snap) => {
      setMeals(snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })) as Meal[]);
    });
    return unsub;
  }, [household?.id]);

  if (!household) {
    return (
      <View style={styles.container}>
        <Text style={styles.empty}>Pair up to track meals together.</Text>
      </View>
    );
  }

  if (meals == null) {
    return (
      <View style={styles.container}>
        <ActivityIndicator />
      </View>
    );
  }

  if (meals.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.empty}>No meals logged yet.</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={meals}
      keyExtractor={(m) => m.id}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{item.restaurantName}</Text>
            {item.cuisine && <Text style={styles.cuisine}>{item.cuisine}</Text>}
          </View>
          <Text style={styles.date}>{new Date(item.eatenAt).toLocaleDateString()}</Text>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  list: { padding: 16, gap: 8 },
  row: { flexDirection: "row", padding: 16, backgroundColor: "white", borderRadius: 12, alignItems: "center" },
  name: { fontSize: 16, fontWeight: "600" },
  cuisine: { fontSize: 14, color: "#666" },
  date: { fontSize: 14, color: "#888" },
  empty: { fontSize: 16, color: "#666" },
});
