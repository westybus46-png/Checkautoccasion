import * as Linking from "expo-linking";
import React from "react";
import { Text } from "react-native";
import { Button, Card, Notice, Screen } from "@/components/ui";

export default function MemoScreen() {
  return (
    <Screen>
      <Card>
        <Text style={{ color: "#ecf2ff", fontWeight: "700" }}>Mémo vendeur</Text>
        <Text style={{ color: "#90a3c0" }}>• Carte grise (certificat d'immatriculation)</Text>
        <Text style={{ color: "#90a3c0" }}>• Certificat de cession</Text>
        <Text style={{ color: "#90a3c0" }}>• Certificat de situation administrative</Text>
        <Text style={{ color: "#90a3c0" }}>• Contrôle technique (&gt; 4 ans)</Text>
      </Card>
      <Card>
        <Text style={{ color: "#ecf2ff", fontWeight: "700" }}>Mémo acheteur</Text>
        <Text style={{ color: "#90a3c0" }}>• Certificat de cession signé</Text>
        <Text style={{ color: "#90a3c0" }}>• Code de cession</Text>
        <Text style={{ color: "#90a3c0" }}>• Demande de nouvelle immatriculation</Text>
        <Button title="CERFA 15776 (cession)" onPress={() => Linking.openURL("https://www.service-public.fr/particuliers/vosdroits/R20300")} />
        <Button title="Service-Public: achat véhicule d'occasion" onPress={() => Linking.openURL("https://www.service-public.fr/particuliers/vosdroits/F16540")} />
        <Button title="Histovec (officiel)" onPress={() => Linking.openURL("https://histovec.interieur.gouv.fr/histovec/home")} />
      </Card>
      <Notice />
    </Screen>
  );
}
