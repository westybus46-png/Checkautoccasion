import React, { useEffect, useState } from "react";
import { Text } from "react-native";
import { apiFetch } from "@/api/client";
import { Card, Notice, Screen } from "@/components/ui";
import { useAppContext } from "@/context/app-context";

export default function FavoritesScreen() {
  const { token } = useAppContext();
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    apiFetch<{ items: any[] }>("/favorites", {}, token ?? undefined).then((d) => setItems(d.items ?? [])).catch(() => setItems([]));
  }, [token]);

  return (
    <Screen>
      <Card>
        <Text style={{ color: "#ecf2ff", fontWeight: "700" }}>Favoris</Text>
        {items.map((item) => <Text key={item.id} style={{ color: "#90a3c0" }}>{item.vehicle_key}</Text>)}
      </Card>
      <Notice />
    </Screen>
  );
}
