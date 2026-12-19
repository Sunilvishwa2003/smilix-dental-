export type ResolvedVideoSource = { kind: 'mp4'; src: string } | { kind: 'embed'; src: string };
export function resolveVideoSource(value?: string | null): ResolvedVideoSource | null;
