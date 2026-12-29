import { CreateVoter } from "@/services/votes/types";
/** Trim, drop empties, de-duplicate by identifier (case-insensitive). */
export function cleanVoters(rows: { identifier: string; code?: string }[]) {
  const seen = new Set<string>();
  const voters: CreateVoter[] = [];
  let duplicates = 0;
  for (const r of rows) {
    const identifier = r.identifier.trim();
    if (!identifier) continue;
    const key = identifier.toLowerCase();
    if (seen.has(key)) {
      duplicates++;
      continue;
    }
    seen.add(key);
    const code = r.code?.trim();
    voters.push(code ? { identifier, code } : { identifier });
  }
  return { voters, duplicates };
}

export async function parseSpreadsheet(file: File) {
  const XLSX = await import("xlsx");
  const wb = XLSX.read(await file.arrayBuffer(), { type: "array" });
  const sheet = wb.Sheets[wb.SheetNames[0]];
  if (!sheet) throw new Error("This file has no sheets.");

  const raw = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: "",
    raw: false, // keep leading zeros etc. as text
  });

  // Normalise headers so "Identifier", " CODE " etc. all work.
  const rows = raw.map((r) => {
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(r)) {
      out[k.trim().toLowerCase()] = String(v ?? "").trim();
    }
    return out;
  });

  if (rows.length === 0) throw new Error("No rows found in this file.");
  if (!("identifier" in rows[0])) {
    throw new Error(
      'Missing required column "identifier". Add it to the first row of your sheet.'
    );
  }
  return rows.map((r) => ({ identifier: r.identifier, code: r.code ?? "" }));
}

export function downloadCsv(filename: string, lines: string[]) {
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const csvCell = (v: string) =>
  `"${v.replace(/^[=+@\-\t\r]/, "'$&").replace(/"/g, '""')}"`;
