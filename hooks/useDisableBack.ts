import { useEffect } from "react";
import { BackHandler } from "react-native";

export function useDisableBack(enabled = true) {
  useEffect(() => {
    if (!enabled) return;

    const sub = BackHandler.addEventListener(
      "hardwareBackPress",
      () => true // ⛔ block back
    );

    return () => sub.remove();
  }, [enabled]);
}