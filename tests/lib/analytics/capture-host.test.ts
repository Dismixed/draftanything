import { describe, expect, it } from "vitest";
import { isCaptureHost } from "@/lib/analytics/capture-host";

describe("isCaptureHost", () => {
  it("captures on the live site", () => {
    expect(isCaptureHost("stimgames.com")).toBe(true);
    expect(isCaptureHost("www.stimgames.com")).toBe(true);
    expect(isCaptureHost("StimGames.com")).toBe(true);
  });

  it("stays quiet on local, tunnel and preview hosts", () => {
    for (const host of [
      "localhost",
      "127.0.0.1",
      "192.168.1.163",
      "noted-navigator-upload-substantial.trycloudflare.com",
      "draftanything-git-main-dismixed.vercel.app",
      "stimgames.com.evil.example",
    ]) {
      expect(isCaptureHost(host)).toBe(false);
    }
  });
});
