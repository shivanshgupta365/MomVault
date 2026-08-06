import { describe, expect, it } from "vitest";
import { extractJsonObject, safeParseJson } from "@/lib/utils";

describe("extractJsonObject", () => {
  it("extracts fenced json", () => {
    const input = "```json\n{\"summary\":\"ok\"}\n```";
    expect(extractJsonObject(input)).toBe('{"summary":"ok"}');
  });

  it("extracts inline json", () => {
    const input = "prefix {\"themes\":[\"care\"]} suffix";
    expect(extractJsonObject(input)).toBe('{"themes":["care"]}');
  });
});

describe("safeParseJson", () => {
  it("returns fallback on parse error", () => {
    const result = safeParseJson("{bad", { ok: false });
    expect(result).toEqual({ ok: false });
  });
});
