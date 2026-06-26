export type DeploymentMode = "self-hosted" | "hosted";

const mode: DeploymentMode =
  process.env.DEPLOYMENT_MODE === "hosted" ? "hosted" : "self-hosted";

export const deployment = {
  mode,
  isHosted: mode === "hosted",
} as const;
