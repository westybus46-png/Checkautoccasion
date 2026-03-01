import { router } from "expo-router";
import React from "react";
import { Text } from "react-native";
import { AdBanner } from "@/components/ad-banner";
import { Button, Card, Notice, Screen } from "@/components/ui";

export default function HomeScreen() {
  return (
    <Screen>
      <Card>
        <Text style={{ color: "#ecf2ff", fontSize: 18, fontWeight: "700" }}>Accueil</Text>
        <Button title="Vérifier avec VIN" onPress={() => router.push("/search-vin")} />
        <Button title="Vérifier par modèle" onPress={() => router.push("/search-model")} />
        <Button title="Favoris" onPress={() => router.push("/favorites")} />
        <Button title="Mémo administratif" onPress={() => router.push("/memo")} />
        <Button title="Confidentialité" onPress={() => router.push("/privacy")} />
      </Card>
      <AdBanner />
      <Notice />
    </Screen>
  );
}
