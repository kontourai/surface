import type { Claim } from "../types.js";

export interface ArtifactDigests {
  kept: string;
  dropped: string;
}

// Only show values for a narrowly recognized comparison. A collision can also
// mean different subjects, metadata or arbitrary private producer content.
export function isDigestPair(value: unknown): value is ArtifactDigests {
  if (!value || typeof value !== "object") return false;
  const { kept, dropped } = value as Partial<ArtifactDigests>;
  const digest = /^sha256:[a-f0-9]{64}$/i;
  return typeof kept === "string" && typeof dropped === "string" &&
    digest.test(kept) && digest.test(dropped) && kept.toLowerCase() !== dropped.toLowerCase();
}

export function differentArtifactDigests(kept?: Claim, dropped?: Claim): ArtifactDigests | undefined {
  if (kept?.subjectType !== "artifact" || dropped?.subjectType !== "artifact" ||
      kept.claimType !== "artifact-digest" || dropped.claimType !== "artifact-digest" ||
      kept.subjectId !== dropped.subjectId || kept.fieldOrBehavior !== dropped.fieldOrBehavior ||
      kept.qualifiers || dropped.qualifiers) return;
  const values = { kept: kept.value, dropped: dropped.value };
  if (isDigestPair(values)) return values;
}
