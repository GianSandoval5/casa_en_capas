import React from "react";
import { Platform } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { MobileLabHomeCareRepository } from "./src/features/homecare/data/mobilelabRepository";
import { HomeCareApp } from "./src/features/homecare/presentation/HomeCareApp";
import { HomeCareStore } from "./src/features/homecare/presentation/store";

const endpoint = (
  process.env.EXPO_PUBLIC_MOBILELAB_URL ||
  (Platform.OS === "android" ? "http://10.0.2.2:4566" : "http://127.0.0.1:4566")
)
  .trim()
  .replace(/\/+$/, "");

const store = new HomeCareStore(new MobileLabHomeCareRepository(endpoint));

export default function App() {
  return (
    <SafeAreaProvider>
      <HomeCareApp store={store} endpoint={endpoint} />
    </SafeAreaProvider>
  );
}
