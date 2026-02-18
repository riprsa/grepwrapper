import { Type, type Static } from "@sinclair/typebox";

const NumberLike = Type.Union([Type.Number(), Type.String()]);

export const GrepFacetBucket = Type.Object({
  val: Type.String(),
  count: NumberLike,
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
  owner_id: Type.Union([Type.String(), Type.Number()]),
  repo: Type.String(),
  branch: Type.String(),
  path: Type.String(),
  content: GrepContent,
  total_matches: NumberLike,
});

export const GrepHits = Type.Object({
  total: NumberLike,
  hits: Type.Array(GrepHit),
});

export const GrepSearchResponse = Type.Object({
  time: NumberLike,
  facets: GrepFacets,
  hits: GrepHits,
});

export type TGrepSearchResponse = Static<typeof GrepSearchResponse>;
export type TGrepHit = Static<typeof GrepHit>;
