#!/usr/bin/env node
import { searchGrepApp } from "./api";

function parseArgs(argv: string[]) {
  const out: Record<string, string | boolean> = {};
  const positional: string[] = [];

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next && !next.startsWith("--")) {
        out[key] = next;
        i++;
      } else {
        out[key] = true;
      }
    } else {
      positional.push(a);
    }
  }

  return { out, positional };
}

function usage() {
  console.log(`grepapp-cli\n\nUsage:\n  bun run src/cli.ts search --q "QMD" [--case] [--words] [--regexp] [--page 2]\n\nExamples:\n  bun run src/cli.ts search --q "QMD - Query Markup Document"\n  bun run src/cli.ts search --q "QMD" --words --page 2\n  bun run src/cli.ts search --q "QMD" --regexp\n`);
}

async function main() {
  const [, , ...rest] = process.argv;
  const cmd = rest[0];

  if (!cmd || cmd === "help" || cmd === "--help" || cmd === "-h") {
    usage();
    process.exit(0);
  }

  if (cmd !== "search") {
    console.error(`Unknown command: ${cmd}`);
    usage();
    process.exit(1);
  }

  const { out } = parseArgs(rest.slice(1));
  const queryValue = out.q;
  if (typeof queryValue !== "string" || queryValue.trim().length === 0) {
    console.error("Missing required --q <query>");
    process.exit(1);
  }
  const q = queryValue;

  const page = typeof out.page === "string" ? Number(out.page) : undefined;
  if (typeof page === "number" && Number.isNaN(page)) {
    console.error("--page must be a number");
    process.exit(1);
  }

  const response = await searchGrepApp({
    q,
    case: !!out.case,
    words: !!out.words,
    regexp: !!out.regexp,
    page,
  });

  console.log(`time=${response.time}ms total=${response.hits.total} returned=${response.hits.hits.length}`);
  for (const hit of response.hits.hits) {
    console.log(`- ${hit.repo}:${hit.path} (matches=${hit.total_matches})`);
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
