import { useCallback, useState } from "react";

/**
 * Grava o <canvas> por alguns segundos e baixa um vídeo.
 *
 * canvas.captureStream() transforma o canvas numa "câmera" e o
 * MediaRecorder grava essa câmera. Chrome, Edge e Firefox gravam WebM;
 * o Safari grava MP4.
 */
const TYPES = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm", "video/mp4"];

const pickType = () =>
  typeof MediaRecorder === "undefined" ? null : TYPES.find((type) => MediaRecorder.isTypeSupported(type)) ?? null;

export const canRecordCanvas = () =>
  typeof HTMLCanvasElement !== "undefined" && "captureStream" in HTMLCanvasElement.prototype && pickType() !== null;

const useCanvasRecorder = (canvasRef) => {
  const [recording, setRecording] = useState(false);

  const record = useCallback(
    (seconds, fileName = "logo-animada") => {
      const canvas = canvasRef.current;
      const mimeType = pickType();
      if (!canvas || !mimeType || recording) return;

      const stream = canvas.captureStream(60);
      const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 6_000_000 });
      const chunks = [];

      recorder.ondataavailable = (event) => event.data.size && chunks.push(event.data);
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        const blob = new Blob(chunks, { type: mimeType });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = `${fileName}.${mimeType.includes("mp4") ? "mp4" : "webm"}`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
        setRecording(false);
      };

      setRecording(true);
      recorder.start();
      setTimeout(() => recorder.stop(), seconds * 1000);
    },
    [canvasRef, recording],
  );

  return { recording, record };
};

export default useCanvasRecorder;
