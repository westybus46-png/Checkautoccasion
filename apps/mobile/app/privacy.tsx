import React from "react";
import { Alert, Text } from "react-native";
import { apiFetch } from "@/api/client";
import { Button, Card, Notice, Screen } from "@/components/ui";
import { useAppContext } from "@/context/app-context";

export default function PrivacyScreen() {
  const { token } = useAppContext();

  const deleteAccount = async () => {
    try {
      await apiFetch("/account/delete", { method: "POST" }, token ?? undefined);
      Alert.alert("Demande envoyée", "Votre demande de suppression a été enregistrée.");
    } catch (error) {
      Alert.alert("Erreur", String(error));
    }
  };

  return (
    <Screen>
      <Card>
        <Text style={{ color: "#ecf2ff", fontWeight: "700" }}>Confidentialité</Text>
        <Text style={{ color: "#90a3c0" }}>Données: email, VIN/vehicle_key, favoris, commentaires, logs de quota.</Text>
        <Text style={{ color: "#90a3c0" }}>Publicités: affichées uniquement en version gratuite.</Text>
        <Text style={{ color: "#90a3c0" }}>Finalités: aide à la décision d'achat, personnalisation et modération.</Text>
        <Text style={{ color: "#90a3c0" }}>Contact support: support@checkautoccasion.app</Text>
        <Button title="Supprimer mon compte" danger onPress={deleteAccount} />
      </Card>
      <Notice />
    </Screen>
  );
}
