"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/**
 * Scales the A4 print sheet to fit the screen width.
 * Print media resets transform so paper output stays 1:1.
 */
export function PrintPreviewFrame({ children }: { children: ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [sheetHeight, setSheetHeight] = useState(0);

  useEffect(() => {
    const stage = stageRef.current;
    const sheet = sheetRef.current;
    if (!stage || !sheet) return;

    function measure() {
      if (!stage || !sheet) return;
      const stageWidth = stage.clientWidth;
      const naturalWidth = sheet.offsetWidth || 1;
      const next = Math.min(1, stageWidth / naturalWidth);
      setScale(Number.isFinite(next) && next > 0 ? next : 1);
      setSheetHeight(sheet.scrollHeight);
    }

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    ro.observe(sheet);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={stageRef} className="print-preview-stage">
      <div
        className="print-preview-scaler"
        style={
          {
            "--print-scale": String(scale),
            height: sheetHeight ? `${Math.ceil(sheetHeight * scale)}px` : undefined,
          } as CSSProperties
        }
      >
        <div ref={sheetRef} className="print-preview-sheet">
          {children}
        </div>
      </div>
    </div>
  );
}
