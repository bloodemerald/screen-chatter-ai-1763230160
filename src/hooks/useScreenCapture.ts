import { useState, useCallback } from "react";
import { compressImage } from "@/lib/utils";

export function useScreenCapture() {
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);

  const captureScreen = useCallback(async () => {
    setIsCapturing(true);
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { mediaSource: "screen" },
      });

      const video = document.createElement("video");
      video.srcObject = stream;
      video.play();

      await new Promise((resolve) => {
        video.onloadedmetadata = resolve;
      });

      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");

      if (ctx) {
        ctx.drawImage(video, 0, 0);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
        const compressed = await compressImage(dataUrl);
        setScreenshot(compressed);
      }

      stream.getTracks().forEach((track) => track.stop());
    } catch (error) {
      console.error("Error capturing screen:", error);
    } finally {
      setIsCapturing(false);
    }
  }, []);

  return { screenshot, isCapturing, captureScreen };
}
