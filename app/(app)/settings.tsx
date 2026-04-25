import { View, Text, Pressable, StyleSheet } from "react-native";
import { signOut } from "firebase/auth";
import { auth } from "@/firebase/config";
import { useAuth } from "@/hooks/useAuth";

export default function Settings() {
  const { user } = useAuth();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Settings</Text>
      <Text style={styles.line}>Signed in as {user?.email}</Text>
      <Pressable style={styles.button} onPress={() => signOut(auth)}>
        <Text style={styles.buttonText}>Sign out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, gap: 16 },
  title: { fontSize: 28, fontWeight: "700", marginTop: 24 },
  line: { fontSize: 16, color: "#666" },
  button: { backgroundColor: "#222", padding: 14, borderRadius: 10, alignItems: "center", marginTop: 24 },
  buttonText: { color: "white", fontSize: 16, fontWeight: "600" },
});
