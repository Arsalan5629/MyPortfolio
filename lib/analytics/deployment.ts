 











let resolvedId: string | undefined;
let resolvedTimestamp: number | undefined;

export function deploymentId(): string {
  if (resolvedId === undefined) {
    resolvedId = process.env.NEXT_PUBLIC_DEPLOYMENT_ID?.trim() || 'dev';
  }
  return resolvedId;
}

export function deploymentTimestamp(): number {
  if (resolvedTimestamp === undefined) {
    const parsed = Number(process.env.NEXT_PUBLIC_DEPLOYMENT_TIMESTAMP ?? 0);
    resolvedTimestamp = Number.isFinite(parsed) && parsed > 0 ? parsed : Date.now();
  }
  return resolvedTimestamp;
}

export interface DeploymentInfo {
  id: string;
  timestamp: number;
  version: string;
}

export function currentDeployment(): DeploymentInfo {
  return {
    id: deploymentId(),
    timestamp: deploymentTimestamp(),
    version: deploymentId(),
  };
}