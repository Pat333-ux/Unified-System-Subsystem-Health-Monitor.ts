// Unified-System-Subsystem-Health-Monitor.ts
// SAIA-Class 300 — deterministic subsystem health monitor engine.

export interface HealthPacket {
  packetId: string;
  engineId: string;
  subsystemId: string;
  metrics: Record<string, number>;
  timestampIso: string;
}

export type HealthStatus =
  | "HEALTHY"
  | "DEGRADED"
  | "CRITICAL"
  | "TIMESTAMP_ERROR"
  | "INVALID_METRICS";

export interface HealthRuling {
  rulingId: string;
  packetId: string;
  status: HealthStatus;
  details: string;
  issuedAtIso: string;
  issuedByEngineId: string;
}

export interface HealthMonitorConfig {
  engineId: string;
  degradedThreshold: number;
  criticalThreshold: number;
}

export class UnifiedSystemSubsystemHealthMonitor {
  private readonly config: HealthMonitorConfig;

  constructor(config: HealthMonitorConfig) {
    this.config = config;
  }

  public evaluate(packet: HealthPacket): HealthRuling {
    const status = this.resolveStatus(packet);

    return {
      rulingId: this.generateRulingId(packet),
      packetId: packet.packetId,
      status,
      details: this.describe(status),
      issuedAtIso: new Date().toISOString(),
      issuedByEngineId: this.config.engineId,
    };
  }

  private resolveStatus(packet: HealthPacket): HealthStatus {
    if (!packet.timestampIso) return "TIMESTAMP_ERROR";
    if (!packet.metrics || Object.keys(packet.metrics).length === 0) {
      return "INVALID_METRICS";
    }

    const score = this.computeHealthScore(packet.metrics);

    if (score < this.config.degradedThreshold) return "HEALTHY";
    if (score < this.config.criticalThreshold) return "DEGRADED";
    return "CRITICAL";
  }

  private computeHealthScore(metrics: Record<string, number>): number {
    const values = Object.values(metrics);
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    return avg;
  }

  private describe(status: HealthStatus): string {
    switch (status) {
      case "HEALTHY":
        return "Subsystem health is stable.";
      case "DEGRADED":
        return "Subsystem shows signs of degradation.";
      case "CRITICAL":
        return "Subsystem health critical; immediate action required.";
      case "TIMESTAMP_ERROR":
        return "Missing or invalid timestamp.";
      case "INVALID_METRICS":
        return "Health metrics missing or invalid.";
    }
  }

  private generateRulingId(packet: HealthPacket): string {
    return `HEALTH-${this.config.engineId}-${packet.packetId}-${Date.now()}`;
  }
}

export const DEFAULT_HEALTH_MONITOR_CONFIG: HealthMonitorConfig = {
  engineId: "Unified-System-Subsystem-Health-Monitor-Class-300",
  degradedThreshold: 50,
  criticalThreshold: 80,
};
