"use client";

import { useCallback, useRef, useState } from "react";
import type { PlacedRide, RideKind } from "./types";

const CELL = 46;
const TAP_THRESHOLD = 12;

type Props = {
  rows: number;
  cols: number;
  rides: PlacedRide[];
  selectedKind: RideKind | null;
  onPlace: (row: number, col: number) => void;
};

export function ParkField({
  rows,
  cols,
  rides,
  selectedKind,
  onPlace,
}: Props) {
  const viewRef = useRef<HTMLDivElement>(null);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const drag = useRef<{
    active: boolean;
    pid: number | null;
    sx: number;
    sy: number;
    px: number;
    py: number;
    moved: boolean;
  }>({
    active: false,
    pid: null,
    sx: 0,
    sy: 0,
    px: 0,
    py: 0,
    moved: false,
  });

  const width = cols * CELL;
  const height = rows * CELL;

  const cellAt = useCallback(
    (clientX: number, clientY: number) => {
      const el = viewRef.current;
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      const vx = clientX - rect.left;
      const vy = clientY - rect.top;
      const cx = vx - pan.x;
      const cy = vy - pan.y;
      const col = Math.floor(cx / CELL);
      const row = Math.floor(cy / CELL);
      if (row < 0 || col < 0 || row >= rows || col >= cols) return null;
      return { row, col };
    },
    [pan.x, pan.y, rows, cols],
  );

  const onPointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      active: true,
      pid: e.pointerId,
      sx: e.clientX,
      sy: e.clientY,
      px: pan.x,
      py: pan.y,
      moved: false,
    };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.active || d.pid !== e.pointerId) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (Math.hypot(dx, dy) > TAP_THRESHOLD) d.moved = true;
    setPan({ x: d.px + dx, y: d.py + dy });
  };

  const endPointer = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.active || d.pid !== e.pointerId) return;
    drag.current.active = false;
    if (!d.moved && selectedKind) {
      const hit = cellAt(e.clientX, e.clientY);
      if (hit) onPlace(hit.row, hit.col);
    }
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
  };

  const rideAt = (row: number, col: number) =>
    rides.find((r) => r.row === row && r.col === col);

  return (
    <div
      ref={viewRef}
      className="relative h-[min(58vh,420px)] w-full max-w-[100vw] touch-none overflow-hidden rounded-2xl border border-[var(--neon-cyan)]/25 bg-[#060912] shadow-[inset_0_0_60px_rgba(0,245,255,0.06)]"
      style={{ touchAction: "none" }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endPointer}
      onPointerCancel={endPointer}
    >
      <div
        className="absolute will-change-transform"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px)`,
          width,
          height,
        }}
      >
        <div
          className="grid h-full w-full gap-0"
          style={{
            gridTemplateColumns: `repeat(${cols}, ${CELL}px)`,
            gridTemplateRows: `repeat(${rows}, ${CELL}px)`,
          }}
        >
          {Array.from({ length: rows * cols }).map((_, i) => {
            const row = Math.floor(i / cols);
            const col = i % cols;
            const ride = rideAt(row, col);
            const border =
              (row + col) % 2 === 0
                ? "border-[var(--grid-mid)]/25"
                : "border-[var(--grid-mid)]/12";
            return (
              <div
                key={`${row}-${col}`}
                className={`box-border flex items-center justify-center border ${border} bg-[#0a1020]/80 text-[10px]`}
                style={{ width: CELL, height: CELL }}
              >
                {ride ? (
                  <span
                    className="neon-rim rounded-md px-1 py-0.5 font-mono text-[9px] leading-tight"
                    style={{
                      color:
                        ride.kind === "pulse_coaster"
                          ? "var(--neon-magenta)"
                          : ride.kind === "holo_wheel"
                            ? "var(--neon-cyan)"
                            : "var(--neon-lime)",
                    }}
                  >
                    {ride.kind === "pulse_coaster"
                      ? "PC"
                      : ride.kind === "holo_wheel"
                        ? "HW"
                        : "NS"}
                  </span>
                ) : (
                  <span className="opacity-20">·</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <div className="pointer-events-none absolute bottom-2 left-2 rounded bg-black/55 px-2 py-1 text-[10px] text-[var(--muted)]">
        Swipe to pan · tap cell to build
      </div>
    </div>
  );
}

export { CELL };
