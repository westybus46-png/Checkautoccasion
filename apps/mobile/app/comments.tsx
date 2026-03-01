import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { Alert, Text } from "react-native";
import { apiFetch } from "@/api/client";
import { Button, Card, Input, Notice, Screen } from "@/components/ui";
import { useAppContext } from "@/context/app-context";

export default function CommentsScreen() {
  const { vehicle_key } = useLocalSearchParams<{ vehicle_key: string }>();
  const { token } = useAppContext();
  const [items, setItems] = useState<any[]>([]);
  const [body, setBody] = useState("");
  const [km, setKm] = useState("");
  const [issueType, setIssueType] = useState("");
  const focusAt = useRef<string | undefined>(undefined);

  useEffect(() => {
    apiFetch<{ items: any[] }>(`/comments?vehicle_key=${vehicle_key}`, {}, token ?? undefined)
      .then((d) => setItems(d.items ?? []))
      .catch(() => setItems([]));
  }, [token, vehicle_key]);

  const onBodyChange = (value: string) => {
    if (value.length - body.length > 40) {
      Alert.alert("Collage désactivé", "Le collage est désactivé pour garantir l’authenticité des retours.");
      return;
    }
    setBody(value.slice(0, 400));
  };

  const submit = async () => {
    await apiFetch("/comments", {
      method: "POST",
      body: JSON.stringify({
        vehicle_key,
        km: Number(km),
        issue_type: issueType,
        cost: null,
        body,
        focused_at: focusAt.current
      })
    }, token ?? undefined);
    Alert.alert("OK", "Avis enregistré.");
  };

  return (
    <Screen>
      <Card>
        <Text style={{ color: "#ecf2ff", fontWeight: "700" }}>Avis utilisateurs (premium)</Text>
        {items.map((item) => (
          <Card key={item.id}>
            <Text style={{ color: "#ecf2ff" }}>{item.km} km · {item.issue_type}</Text>
            <Text style={{ color: "#90a3c0" }}>{item.body}</Text>
            <Button title="Signaler" onPress={() => apiFetch("/comment-reports", { method: "POST", body: JSON.stringify({ comment_id: item.id, reason: "Contenu inapproprié" }) }, token ?? undefined)} />
          </Card>
        ))}
      </Card>
      <Card>
        <Text style={{ color: "#90a3c0" }}>Le collage est désactivé pour garantir l’authenticité des retours.</Text>
        <Input placeholder="Kilométrage" value={km} onChangeText={setKm} keyboardType="numeric" />
        <Input placeholder="Type de problème" value={issueType} onChangeText={setIssueType} />
        <Input
          placeholder="Votre avis (400 caractères max)"
          value={body}
          onFocus={() => { focusAt.current = new Date().toISOString(); }}
          onChangeText={onBodyChange}
          maxLength={400}
          multiline
          contextMenuHidden
          autoCorrect={false}
        />
        <Text style={{ color: "#90a3c0", textAlign: "right" }}>{body.length}/400</Text>
        <Button title="Ajouter mon avis" onPress={submit} />
      </Card>
      <Notice />
    </Screen>
  );
}
