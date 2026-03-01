import React from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { colors } from "@/theme/colors";

export function Screen({ children }: { children: React.ReactNode }) {
  return <View style={styles.screen}>{children}</View>;
}

export function Card({ children }: { children: React.ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

export function Label({ children }: { children: React.ReactNode }) {
  return <Text style={styles.label}>{children}</Text>;
}

export function Input(props: React.ComponentProps<typeof TextInput>) {
  return <TextInput placeholderTextColor={colors.muted} style={styles.input} {...props} />;
}

export function Button({ title, onPress, danger }: { title: string; onPress?: () => void; danger?: boolean }) {
  return (
    <Pressable onPress={onPress} style={[styles.button, danger && { backgroundColor: colors.danger }]}>
      <Text style={styles.buttonText}>{title}</Text>
    </Pressable>
  );
}

export function Notice() {
  return <Text style={styles.notice}>Informations indicatives — se référer aux sources officielles.</Text>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, padding: 16, gap: 12 },
  card: { backgroundColor: colors.card, borderRadius: 12, padding: 12, gap: 8 },
  label: { color: colors.text, fontSize: 16, fontWeight: "600" },
  input: { backgroundColor: "#142b4a", color: colors.text, borderRadius: 10, padding: 12 },
  button: { backgroundColor: colors.accent, borderRadius: 10, padding: 12, alignItems: "center" },
  buttonText: { color: "#052312", fontWeight: "700" },
  notice: { color: colors.muted, fontSize: 12, marginTop: 6 }
});
