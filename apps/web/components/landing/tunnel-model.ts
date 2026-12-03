export const HANDSHAKE_MS = 900;

export const TUNNEL_PHASES = ["disconnected", "handshake", "connected"] as const;

export type TunnelPhase = (typeof TUNNEL_PHASES)[number];

export type BeamMode = "idle" | "hold" | "travel" | "static-end";

export type OrbTone = "muted" | "gold" | "emerald";

export function phaseAfterConnect(reducedMotion: boolean): TunnelPhase {
  return reducedMotion ? "connected" : "handshake";
}

export function phaseAfterHandshakeTick(): TunnelPhase {
  return "connected";
}

export function phaseAfterDisconnect(): TunnelPhase {
  return "disconnected";
}

export function switchChecked(phase: TunnelPhase): boolean {
  return phase !== "disconnected";
}

export function phaseLabel(phase: TunnelPhase): string {
  switch (phase) {
    case "disconnected":
      return "غير متصل";
    case "handshake":
      return "مصافحة";
    case "connected":
      return "متصل";
  }
}

export function phaseDescription(phase: TunnelPhase): string {
  switch (phase) {
    case "disconnected":
      return "المسار متوقف. حرّك المفتاح لعرض المصافحة ثم الاتصال.";
    case "handshake":
      return "المصافحة جارية بين الجهاز وعقدة VLESS.";
    case "connected":
      return "الجهاز يمر عبر النفق. السطر التالي مثال توضيحي وليس خادماً.";
  }
}

export function beamMode(phase: TunnelPhase, reducedMotion: boolean): BeamMode {
  if (phase === "connected" && reducedMotion) {
    return "static-end";
  }
  if (phase === "connected") {
    return "travel";
  }
  if (phase === "handshake" && !reducedMotion) {
    return "hold";
  }
  return "idle";
}

export function orbTone(phase: TunnelPhase): OrbTone {
  if (phase === "handshake") {
    return "gold";
  }
  if (phase === "connected") {
    return "emerald";
  }
  return "muted";
}

export function orbPulses(reducedMotion: boolean): boolean {
  return !reducedMotion;
}
