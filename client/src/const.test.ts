import { describe, expect, it } from "vitest";
import { createOAuthLoginUrl } from "./const";
import { decodeOAuthState } from "@shared/const";

describe("createOAuthLoginUrl", () => {
  it("builds a sign-in URL with the callback and CSRF nonce", () => {
    const url = createOAuthLoginUrl({
      oauthPortalUrl: "https://auth.example.com/",
      appId: "mipymes-app",
      redirectUri: "https://shop.example.com/api/oauth/callback",
      nonce: "nonce-123",
    });

    expect(url.origin + url.pathname).toBe("https://auth.example.com/app-auth");
    expect(url.searchParams.get("appId")).toBe("mipymes-app");
    expect(url.searchParams.get("redirectUri")).toBe(
      "https://shop.example.com/api/oauth/callback"
    );
    expect(url.searchParams.get("type")).toBe("signIn");
    expect(decodeOAuthState(url.searchParams.get("state") ?? "")).toEqual({
      redirectUri: "https://shop.example.com/api/oauth/callback",
      nonce: "nonce-123",
    });
  });
});
