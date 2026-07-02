"use client";

import { useRef, useState, useTransition } from "react";
import { Eraser, PenLine, Loader2 } from "lucide-react";
import { signContract } from "../actions";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

export function SignaturePad({ contractId, dict }: { contractId: string; dict: Dictionary }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const hasDrawn = useRef(false);
  const [signedByName, setSignedByName] = useState("");
  const [pending, startTransition] = useTransition();
  const t = dict.contractDetail;

  function getCtx() {
    const canvas = canvasRef.current;
    return canvas?.getContext("2d") || null;
  }

  function pos(e: React.MouseEvent | React.TouchEvent) {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const point = "touches" in e ? e.touches[0] : e;
    return { x: point.clientX - rect.left, y: point.clientY - rect.top };
  }

  function start(e: React.MouseEvent | React.TouchEvent) {
    drawing.current = true;
    const ctx = getCtx();
    if (!ctx) return;
    const { x, y } = pos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  }

  function move(e: React.MouseEvent | React.TouchEvent) {
    if (!drawing.current) return;
    const ctx = getCtx();
    if (!ctx) return;
    const { x, y } = pos(e);
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#0F172A";
    ctx.lineTo(x, y);
    ctx.stroke();
    hasDrawn.current = true;
  }

  function end() {
    drawing.current = false;
  }

  function clear() {
    const canvas = canvasRef.current;
    const ctx = getCtx();
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    hasDrawn.current = false;
  }

  function submit() {
    if (!signedByName.trim()) return;
    const dataUrl = hasDrawn.current ? canvasRef.current?.toDataURL("image/png") : "";
    const fd = new FormData();
    fd.set("signedByName", signedByName.trim());
    fd.set("signatureDataUrl", dataUrl || "");
    startTransition(() => signContract(contractId, fd));
  }

  return (
    <div className="space-y-3">
      <div>
        <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">{t.signatoryName}</label>
        <input
          value={signedByName}
          onChange={(e) => setSignedByName(e.target.value)}
          placeholder={t.signatoryPlaceholder}
          className="w-full px-3 py-2 rounded-lg border border-[var(--border-default)] text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">{t.drawSignature}</label>
        <canvas
          ref={canvasRef}
          width={420}
          height={140}
          className="w-full border border-dashed border-[var(--text-faint)] rounded-lg bg-[var(--bg-subtle)] touch-none cursor-crosshair"
          onMouseDown={start}
          onMouseMove={move}
          onMouseUp={end}
          onMouseLeave={end}
          onTouchStart={start}
          onTouchMove={move}
          onTouchEnd={end}
        />
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={clear}
          className="flex items-center gap-1.5 text-xs font-medium border border-[var(--border-default)] hover:bg-[var(--bg-subtle)] px-3 py-2 rounded-lg transition text-[var(--text-primary)]"
        >
          <Eraser className="w-3.5 h-3.5" /> {t.clear}
        </button>
        <button
          type="button"
          disabled={pending || !signedByName.trim()}
          onClick={submit}
          className="flex-1 flex items-center justify-center gap-2 text-sm font-medium bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white px-4 py-2 rounded-lg transition"
        >
          {pending ? <Loader2 className="w-4 h-4 animate-spin" /> : <PenLine className="w-4 h-4" />}
          {t.signAndActivate}
        </button>
      </div>
    </div>
  );
}
