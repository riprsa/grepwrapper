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

export async function searchGrepApp(params: SearchParams): Promise<TGrepSearchResponse> {
  const url = buildSearchUrl(params);
  const res = await fetch(url, {
    method: "GET",
    headers: {
      "accept": "application/json",
      "user-agent": "grepapp-cli/0.1.0"
    }
  });

  if (!res.ok) {
    throw new Error(`grep.app request failed: ${res.status} ${res.statusText}`);
  }

  const json = await res.json();
  if (!Value.Check(GrepSearchResponse, json)) {
    throw new Error("grep.app response did not match expected TypeBox schema");
  }

  return json;
}
