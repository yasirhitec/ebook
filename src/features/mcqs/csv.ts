import { z } from "zod";

export type CsvQuestionRow = {
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: "A" | "B" | "C" | "D";
};

const correctSchema = z.enum(["A", "B", "C", "D"]);

// Minimal CSV parser that supports:
// - comma-separated values
// - quoted fields with escaped quotes ("")
// - newlines
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  const pushField = () => {
    row.push(field.trim());
    field = "";
  };

  const pushRow = () => {
    // ignore completely empty trailing line
    const isEmpty = row.length === 1 && row[0].trim() === "";
    if (!isEmpty) rows.push(row);
    row = [];
  };

  for (let i = 0; i < text.length; i++) {
    const c = text[i];

    if (c === '"') {
      if (inQuotes && text[i + 1] === '"') {
        field += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (!inQuotes && c === ",") {
      pushField();
      continue;
    }

    if (!inQuotes && (c === "\n" || c === "\r")) {
      // handle CRLF
      if (c === "\r" && text[i + 1] === "\n") i++;
      pushField();
      pushRow();
      continue;
    }

    field += c;
  }

  // flush
  pushField();
  pushRow();

  return rows;
}

export function parseMcqCsv(text: string): {
  rows: CsvQuestionRow[];
  errors: { line: number; message: string }[];
} {
  const parsed = parseCsv(text);
  if (parsed.length === 0) return { rows: [], errors: [{ line: 1, message: "CSV is empty" }] };

  const header = parsed[0].map((h) => h.toLowerCase());
  const col = (name: string) => header.indexOf(name);

  // Supported headers (A/B/C/D): question, option_a, option_b, option_c, option_d, correct_option
  const required = ["question", "option_a", "option_b", "option_c", "option_d", "correct_option"];
  const missing = required.filter((r) => col(r) === -1);
  if (missing.length) {
    return {
      rows: [],
      errors: [{ line: 1, message: `Missing columns: ${missing.join(", ")}` }],
    };
  }

  const errors: { line: number; message: string }[] = [];
  const rows: CsvQuestionRow[] = [];

  for (let i = 1; i < parsed.length; i++) {
    const lineNum = i + 1;
    const r = parsed[i];
    const question = (r[col("question")] ?? "").trim();
    const option_a = (r[col("option_a")] ?? "").trim();
    const option_b = (r[col("option_b")] ?? "").trim();
    const option_c = (r[col("option_c")] ?? "").trim();
    const option_d = (r[col("option_d")] ?? "").trim();
    const correctRaw = (r[col("correct_option")] ?? "").trim().toUpperCase();

    if (!question) {
      errors.push({ line: lineNum, message: "Question is required" });
      continue;
    }
    if (!option_a || !option_b || !option_c || !option_d) {
      errors.push({ line: lineNum, message: "All 4 options are required" });
      continue;
    }
    const correct = correctSchema.safeParse(correctRaw);
    if (!correct.success) {
      errors.push({ line: lineNum, message: "correct_option must be A/B/C/D" });
      continue;
    }

    rows.push({
      question,
      option_a,
      option_b,
      option_c,
      option_d,
      correct_option: correct.data,
    });
  }

  return { rows, errors };
}
