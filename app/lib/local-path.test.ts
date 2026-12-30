import { describe, expect, it } from "vitest";
import { localPath } from "./local-path";

describe("localPath", () => {
  it("keeps paths on this site", () => {
    expect(localPath("/apply?sector=energy#top", "/account")).toBe("/apply?sector=energy#top");
    expect(localPath("http://localhost:3141/account/ballots", "/account")).toBe(
      "/account/ballots",
    );
  });

  it("never leaves this site", () => {
    expect(localPath("https://evil.example/phish", "/account")).toBe("/phish");
    expect(localPath("//evil.example", "/account")).toBe("/");
    expect(localPath("/\\evil.example", "/account")).toBe("/");
    expect(localPath("https://a.example//evil.example", "/account")).toBe("/account");
    expect(localPath("/.//evil.example", "/account")).toBe("/account");
  });

  it("falls back on scripts, lists and nothing", () => {
    expect(localPath("javascript:alert(1)", "/account")).toBe("/account");
    expect(localPath(["/a", "/b"], "/account")).toBe("/account");
    expect(localPath(undefined, "/account")).toBe("/account");
  });
});
