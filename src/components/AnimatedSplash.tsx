import { useEffect } from "react";
import { View } from "react-native";
import { WebView } from "react-native-webview";
import { SPLASH_HTML } from "./splashSvg";

const SPLASH_DURATION_MS = 3500;

type AnimatedSplashProps = {
  onFinish: () => void;
};

export function AnimatedSplash({ onFinish }: AnimatedSplashProps) {
  useEffect(() => {
    const timer = setTimeout(onFinish, SPLASH_DURATION_MS);
    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <View style={{ flex: 1, backgroundColor: "#2D59F0" }}>
      <WebView
        source={{ html: SPLASH_HTML }}
        originWhitelist={["*"]}
        scrollEnabled={false}
        bounces={false}
        pointerEvents="none"
        style={{ flex: 1, backgroundColor: "#2D59F0" }}
      />
    </View>
  );
}
