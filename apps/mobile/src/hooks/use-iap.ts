import { useEffect } from "react";
import { initConnection, endConnection, purchaseUpdatedListener, requestSubscription, requestPurchase } from "react-native-iap";

export function useIap(onReceipt: (productId: string, receipt: string, platform: "ios" | "android") => Promise<void>) {
  useEffect(() => {
    let sub: { remove: () => void } | undefined;
    initConnection().then(() => {
      sub = purchaseUpdatedListener(async (purchase) => {
        const receipt = purchase.transactionReceipt;
        if (!receipt) return;
        await onReceipt(
          purchase.productId,
          receipt,
          purchase.transactionId?.includes("ios") ? "ios" : "android"
        );
      });
    });
    return () => {
      sub?.remove();
      endConnection();
    };
  }, [onReceipt]);

  const buyPremium = () => requestSubscription({ sku: "premium_monthly_399" });
  const buyPack10 = () => requestPurchase({ sku: "pack10_499" });

  return { buyPremium, buyPack10 };
}
