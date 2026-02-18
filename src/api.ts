import { Value } from "@sinclair/typebox/value";
import { GrepSearchResponse, type TGrepSearchResponse } from "./types";

const BASE_URL = "https://grep.app/api/search";

export type SearchParams = {
  q: string;
  case?: boolean;
  words?: boolean;
  regexp?: boolean;
  page?: number;
};

export function buildSearchUrl(params: SearchParams): string {
  const url = new URL(BASE_URL);
  url.searchParams.set("q", params.q);
  if (typeof params.case === "boolean") url.searchParams.set("case", String(params.case));
  if (typeof params.words === "boolean") url.searchParams.set("words", String(params.words));
  if (typeof params.regexp === "boolean") url.searchParams.set("regexp", String(params.regexp));
  if (typeof params.page === "number") url.searchParams.set("page", String(params.page));
  return url.toString();
}

function isUsableFallbackPayload(value: unknown): value is TGrepSearchResponse {
  const v = value as any;
  return !!(
    v &&
    typeof v === "object" &&
    v.hits &&
    typeof v.hits === "object" &&
    Array.isArray(v.hits.hits)
  );
}

export async function searchGrepApp(params: SearchParams): Promise<TGrepSearchResponse> {
  const url = buildSearchUrl(params);
  const res = await fetch(url, {
    method: "GET",
    headers: {
      "accept": "application/json",
      "user-agent": "grepwrapper/0.3.0"
    }
  });

  if (!res.ok) {
    throw new Error(`grep.app request failed: ${res.status} ${res.statusText}`);
  }

  const json: unknown = await res.json();

  // Strict mode first (default)
  if (Value.Check(GrepSearchResponse, json)) {
    return json;
  }

  // Fallback mode: tolerate API type drift instead of hard-failing.
  if (isUsableFallbackPayload(json)) {
    console.warn("[grepwrapper] Warning: schema mismatch, falling back to permissive parsing.");
    return json as TGrepSearchResponse;
  }

  throw new Error("grep.app response is unusable (schema mismatch and no fallback shape)");
}
