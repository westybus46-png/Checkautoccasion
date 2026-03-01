import { router } from "expo-router";
import React from "react";
import { Text } from "react-native";
import { Button, Card, Notice, Screen } from "@/components/ui";

export default function SplashOnboarding() {
  return (
    <Screen>
      <Card>
        <Text style={{ color: "#ecf2ff", fontSize: 24, fontWeight: "700" }}>CheckAutOccasion</Text>
        <Text style={{ color: "#90a3c0" }}>Analyse indicative de véhicules d'occasion avant achat.</Text>
        <Button title="Commencer" onPress={() => router.push("/auth")} />
      </Card>
      <Notice />
    </Screen>
  );
}
