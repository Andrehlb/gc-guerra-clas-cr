export type SearchMode = "clan" | "player";

export type BattleStatus = "completed" | "inProgress" | "pending" | "training";

type WarMember = {
  tag: string;
  name: string;
  battlesDone: number;
  battlesMissing: number;
  battleStatus: BattleStatus;
};

export type WarResult = {
  clan: { name: string; tag: string };
  members: WarMember[];
  searchedPlayerTag?: string;
};

export type QueryError =
  | "invalidTag"
  | "clanNotFound"
  | "playerNotFound"
  | "playerWithoutClan"
  | "noCurrentWar"
  | "busy"
  | "failed";

export type SearchState =
  | { kind: "idle" | "loading" }
  | { kind: "error"; error: QueryError }
  | { kind: "success"; data: WarResult };

const responseErrors = {
  INVALID_TAG: "invalidTag",
  CLAN_NOT_FOUND: "clanNotFound",
  PLAYER_NOT_FOUND: "playerNotFound",
  PLAYER_WITHOUT_CLAN: "playerWithoutClan",
  NO_CURRENT_WAR: "noCurrentWar",
  SUPERCELL_BUSY: "busy",
} as const satisfies Record<string, QueryError>;

export async function searchWar(
  mode: SearchMode,
  rawTag: string,
  signal: AbortSignal,
): Promise<SearchState> {
  const tag = rawTag.trim().toUpperCase().replace(/^#/, "");
  if (!/^[A-Z0-9]{2,15}$/.test(tag)) {
    return { kind: "error", error: "invalidTag" };
  }

  const path = mode === "clan" ? "/war-members/current" : "/war-members/current/player";
  const query = new URLSearchParams({ [mode === "clan" ? "clanTag" : "playerTag"]: `#${tag}` });
  const response = await fetch(`${path}?${query}`, { signal, cache: "no-store" });

  if (response.ok) {
    const data: WarResult = await response.json();
    return { kind: "success", data };
  }

  const body = await response.json().catch(() => null);
  const code: unknown = body?.code;
  const error = typeof code === "string" && Object.hasOwn(responseErrors, code)
    ? responseErrors[code as keyof typeof responseErrors]
    : "failed";

  return { kind: "error", error };
}

export function normalizeSearchText(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f#]/g, "").trim().toLowerCase();
}
