import { router } from "expo-router";
import React, { useCallback } from "react";
import { Alert, Text, View } from "react-native";
import { apiFetch } from "@/api/client";
import { AdBanner } from "@/components/ad-banner";
import { Button, Card, Notice, Screen } from "@/components/ui";
import { useAppContext } from "@/context/app-context";
import { useIap } from "@/hooks/use-iap";
import { getLatestReport } from "@/utils/report-store";

export default function ResultScreen() {
  const report = getLatestReport();
  const { token, premium, setPremium } = useAppContext();

  const onReceipt = useCallback(async (productId: string, receipt: string, platform: "ios" | "android") => {
    await apiFetch("/entitlements/verify", { method: "POST", body: JSON.stringify({ productId, receipt, platform }) }, token ?? undefined);
    if (productId.includes("premium")) setPremium(true);
    Alert.alert("Achat validé", "Vos droits ont été mis à jour.");
  }, [token, setPremium]);

  const { buyPack10, buyPremium } = useIap(onReceipt);

  if (!report) {
    return (
      <Screen>
        <Card><Text style={{ color: "#ecf2ff" }}>Aucun rapport disponible.</Text></Card>
      </Screen>
    );
  }

  return (
    <Screen>
      <Card>
        <Text style={{ color: "#ecf2ff", fontSize: 42, fontWeight: "800" }}>{report.score15}/15</Text>
        <Text style={{ color: "#ecf2ff" }}>Profil global: {report.profile}</Text>
        <Text style={{ color: "#ecf2ff" }}>Confiance: {report.confidence}</Text>
        {report.systems.map((sys: any) => (
          <View key={sys.name}>
            <Text style={{ color: "#33d17a" }}>{sys.name}: {sys.level}</Text>
            <Text style={{ color: "#90a3c0" }}>{sys.rationale}</Text>
          </View>
        ))}
        <Text style={{ color: "#ecf2ff", fontWeight: "700", marginTop: 8 }}>Checklist avant achat</Text>
        {report.checklist.map((item: string, i: number) => <Text key={item} style={{ color: "#90a3c0" }}>{i + 1}. {item}</Text>)}
        <Button title="Ajouter aux favoris" onPress={() => apiFetch("/favorites", { method: "POST", body: JSON.stringify({ vehicle_key: report.vehicle.vehicle_key }) }, token ?? undefined)} />
        <Text style={{ color: "#ecf2ff" }}>Quota gratuit restant: {report.monetization?.free_remaining ?? "-"}/3</Text>
        <Button title="Passer Premium (3,99€/mois)" onPress={() => buyPremium()} />
        <Button title="Pack 10 analyses (4,99€)" onPress={() => buyPack10()} />
        <Button title="Avis utilisateurs" onPress={() => premium ? router.push(`/comments?vehicle_key=${report.vehicle.vehicle_key}`) : Alert.alert("Premium requis")} />
      </Card>
      <AdBanner />
      <Notice />
    </Screen>
  );
}
