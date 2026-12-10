import { describe, it, expect } from "vitest";
import { getImageUrl, type ImagePreset } from "./images";

const SUPABASE =
  "https://egbohbwiywgyyculswvf.supabase.co/storage/v1/object/public/prestataires-photos/abc/photo.jpg";

describe("getImageUrl", () => {
  it("returns empty string for null/undefined/empty", () => {
    expect(getImageUrl(null, "cover")).toBe("");
    expect(getImageUrl(undefined, "cover")).toBe("");
    expect(getImageUrl("", "thumb")).toBe("");
  });

  it("returns external URLs unchanged", () => {
    const ext = "https://example.com/foo.jpg";
    expect(getImageUrl(ext, "cover")).toBe(ext);
    expect(getImageUrl("/placeholder.svg", "thumb")).toBe("/placeholder.svg");
  });

  it("rewrites Supabase object URL to render endpoint with cover preset", () => {
    const out = getImageUrl(SUPABASE, "cover");
    expect(out).toContain("/storage/v1/render/image/public/");
    expect(out).not.toContain("/storage/v1/object/public/");
    expect(out).toContain("width=1200");
    expect(out).toContain("quality=80");
  });

  it("applies thumb preset", () => {
    const out = getImageUrl(SUPABASE, "thumb");
    expect(out).toContain("width=400");
    expect(out).toContain("quality=75");
  });

  it("applies vignette preset by height only, without cropping", () => {
    const out = getImageUrl(SUPABASE, "vignette");
    expect(out).toContain("height=220");
    expect(out).toContain("resize=contain");
    expect(out).not.toContain("width=");
  });

  it("applies hero preset", () => {
    const out = getImageUrl(SUPABASE, "hero");
    expect(out).toContain("width=1600");
    expect(out).toContain("quality=80");
  });

  it("preserves existing query string", () => {
    const out = getImageUrl(`${SUPABASE}?t=123`, "cover");
    expect(out).toContain("?t=123&width=1200");
  });

  it.each<[ImagePreset, number, number]>([
    ["cover", 1200, 80],
    ["thumb", 400, 75],
    ["hero", 1600, 80],
    ["full", 2000, 85],
  ])("preserves the complete image for preset %s", (preset, width, quality) => {
    const params = new URL(getImageUrl(SUPABASE, preset)).searchParams;
    expect(params.get("resize")).toBe("contain");
    expect(params.get("width")).toBe(String(width));
    expect(params.get("quality")).toBe(String(quality));
    expect(params.has("height")).toBe(false);
  });

  it("replaces an existing crop transformation without duplicate parameters", () => {
    const out = getImageUrl(`${SUPABASE}?resize=cover&width=100&t=123#photo`, "cover");
    const parsed = new URL(out);
    expect(parsed.searchParams.getAll("resize")).toEqual(["contain"]);
    expect(parsed.searchParams.getAll("width")).toEqual(["1200"]);
    expect(parsed.searchParams.get("t")).toBe("123");
    expect(parsed.hash).toBe("#photo");
  });

  it("normalizes an already transformed URL for the full preset", () => {
    const render = SUPABASE.replace("/object/public/", "/render/image/public/");
    const parsed = new URL(getImageUrl(`${render}?resize=cover&width=1200&quality=80`, "full"));
    expect(parsed.searchParams.get("resize")).toBe("contain");
    expect(parsed.searchParams.get("width")).toBe("2000");
    expect(parsed.searchParams.get("quality")).toBe("85");
  });
});
