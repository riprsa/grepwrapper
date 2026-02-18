import { Type, type Static } from "@sinclair/typebox";

export const GrepFacetBucket = Type.Object({
  val: Type.String(),
  count: Type.Number(),
});

export const GrepFacets = Type.Object({
  lang: Type.Object({
    buckets: Type.Array(GrepFacetBucket),
  }),
});

export const GrepContent = Type.Object({
  snippet: Type.String(),
});

export const GrepHit = Type.Object({
  owner_id: Type.String(),
  repo: Type.String(),
  branch: Type.String(),
  path: Type.String(),
  content: GrepContent,
  total_matches: Type.Number(),
});

export const GrepHits = Type.Object({
  total: Type.Number(),
  hits: Type.Array(GrepHit),
});

export const GrepSearchResponse = Type.Object({
  time: Type.Number(),
  facets: GrepFacets,
  hits: GrepHits,
});

export type TGrepSearchResponse = Static<typeof GrepSearchResponse>;
export type TGrepHit = Static<typeof GrepHit>;
