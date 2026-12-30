import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { createSignedAuthSession } from "@/lib/server/auth-session-cookie";
import { AiGatewayAuthenticationError, aiGatewayFromRequest } from "./request-gateway";
import { textProviderSettings, imageProviderSettings } from "@/lib/ai-gateway";

const timeoutSettings = {
  textMaxOutputTokens: 24000,
  textStreamFirstEventTimeoutSeconds: 120,
  textStreamIdleTimeoutSeconds: 180,
  textStreamMaxDurationSeconds: 1_200,
  textNonStreamTimeoutSeconds: 600,
  imageGenerationTimeoutSeconds: 600,
};

function authCookie(userId: string) {
  return `kaleido.user-id=${createSignedAuthSession(userId)}`;
}

describe("aiGatewayFromRequest", () => {
  beforeEach(() => vi.stubEnv("AUTH_SESSION_SECRET", "test-session-secret-with-at-least-32-characters"));
  afterEach(() => vi.unstubAllEnvs());

  test("carries valid overrides into request snapshots and rejects malformed persisted values", async () => {
    const user = { writingProvider: "gpt-6-sol", aiGateway: "quickrouter", quickRouterEndpoint: "direct", imageModel: "gpt-image-2.6", imageGateway: "crazyrouter", imageQuickRouterEndpoint: "main", imageBillingMode: "per_image", imageQuality: "medium", textReasoningEffort: "medium", textStreamingEnabled: true, ...timeoutSettings, customModels: { "quickrouter-direct": { text: "text-next" }, crazyrouter: { image: "image-next" } } };
    const findUnique = vi.fn().mockResolvedValue(user);
    const request = new Request("http://localhost/api/test", { headers: { cookie: authCookie("teacher-1") } });
    const snapshot = await aiGatewayFromRequest(request, { user: { findUnique } });
    expect(textProviderSettings(snapshot).textMaxOutputTokens).toBe(24000);
    expect(textProviderSettings(snapshot).customModel).toBe("text-next");
    expect(imageProviderSettings(snapshot)).toMatchObject({ customModel: "image-next", imageQuality: "medium" });
    findUnique.mockResolvedValue({ ...user, customModels: {} });
    await expect(aiGatewayFromRequest(request, { user: { findUnique } })).rejects.toThrow("文本模型与提供方不兼容");
    findUnique.mockResolvedValue({ ...user, customModels: { crazyrouter: { image: 12 } } });
    await expect(aiGatewayFromRequest(request, { user: { findUnique } })).rejects.toThrow("自定义模型配置无效");
  });

  test("uses the authenticated account preference and ignores unrelated cookies", async () => {
    const findUnique = vi.fn().mockResolvedValue({
      id: "teacher-1",
      username: "teacher",
      password: "secret",
      displayName: "Teacher",
      writingProvider: "deepseek-v4-pro",
      aiGateway: "crazyrouter",
      quickRouterEndpoint: "direct",
      imageModel: "gpt-image-2",
      imageGateway: "quickrouter",
      imageQuickRouterEndpoint: "direct",
      imageBillingMode: "per_image",
      textReasoningEffort: "high",
      textStreamingEnabled: true,
      ...timeoutSettings,
      imageQuality: "low",
    });
    const request = new Request("http://localhost/api/test", {
      headers: { cookie: `${authCookie("teacher-1")}; theme=dark` },
    });

    await expect(aiGatewayFromRequest(request, { user: { findUnique } })).resolves.toEqual({
      writingProvider: "deepseek-v4-pro",
      aiGateway: "crazyrouter",
      quickRouterEndpoint: "direct",
      imageModel: "gpt-image-2",
      imageGateway: "quickrouter",
      imageQuickRouterEndpoint: "direct",
      imageBillingMode: "per_image",
      textReasoningEffort: "high",
      textStreamingEnabled: true,
      ...timeoutSettings,
      imageQuality: "high",
    });
    expect(findUnique).toHaveBeenCalledWith({ where: { id: "teacher-1" } });
  });

  test("reads the latest account preference on every request without requiring another login", async () => {
    let aiGateway: "quickrouter" | "crazyrouter" = "quickrouter";
    const findUnique = vi.fn().mockImplementation(async () => ({
      id: "teacher-1",
      username: "teacher",
      password: "secret",
      displayName: "Teacher",
      writingProvider: "gpt-5.6-sol" as const,
      aiGateway,
      quickRouterEndpoint: "main",
      imageModel: "gpt-image-2" as const,
      imageGateway: "crazyrouter" as const,
      imageQuickRouterEndpoint: "main" as const,
      imageBillingMode: "per_image" as const,
      textReasoningEffort: "medium" as const,
      textStreamingEnabled: true,
      ...timeoutSettings,
      imageQuality: "medium" as const,
    }));
    const db = { user: { findUnique } };
    const request = new Request("http://localhost/api/test", {
      headers: { cookie: authCookie("teacher-1") },
    });

    await expect(aiGatewayFromRequest(request, db)).resolves.toEqual({
      writingProvider: "gpt-5.6-sol",
      aiGateway: "quickrouter",
      quickRouterEndpoint: "main",
      imageModel: "gpt-image-2",
      imageGateway: "crazyrouter",
      imageQuickRouterEndpoint: "main",
      imageBillingMode: "per_image",
      textReasoningEffort: "medium",
      textStreamingEnabled: true,
      ...timeoutSettings,
      imageQuality: "medium",
    });
    aiGateway = "crazyrouter";
    await expect(aiGatewayFromRequest(request, db)).resolves.toEqual({
      writingProvider: "gpt-5.6-sol",
      aiGateway: "crazyrouter",
      quickRouterEndpoint: "main",
      imageModel: "gpt-image-2",
      imageGateway: "crazyrouter",
      imageQuickRouterEndpoint: "main",
      imageBillingMode: "per_image",
      textReasoningEffort: "medium",
      textStreamingEnabled: true,
      ...timeoutSettings,
      imageQuality: "medium",
    });
    expect(findUnique).toHaveBeenCalledTimes(2);
  });

  test("rejects a request without an authenticated account instead of falling back to a gateway cookie", async () => {
    const request = new Request("http://localhost/api/test", {
      headers: { cookie: "kaleido.ai-gateway=crazyrouter" },
    });
    const findUnique = vi.fn();

    await expect(aiGatewayFromRequest(request, { user: { findUnique } })).rejects.toBeInstanceOf(AiGatewayAuthenticationError);
    expect(findUnique).not.toHaveBeenCalled();
  });

  test("rejects a removed account instead of using a default gateway", async () => {
    const db = { user: { findUnique: vi.fn().mockResolvedValue(null) } };
    const request = new Request("http://localhost/api/test", {
      headers: { cookie: authCookie("removed-user") },
    });

    await expect(aiGatewayFromRequest(request, db)).rejects.toBeInstanceOf(AiGatewayAuthenticationError);
  });

  test("rejects a persisted image combination outside the preset compatibility matrix", async () => {
    const findUnique = vi.fn().mockResolvedValue({
      writingProvider: "gpt-6-sol",
      aiGateway: "easy88ai",
      quickRouterEndpoint: "main",
      imageModel: "gpt-image-2.5-sunburst",
      imageGateway: "crazyrouter",
      imageQuickRouterEndpoint: "main",
      imageBillingMode: "metered",
      textReasoningEffort: "medium",
      textStreamingEnabled: true,
      ...timeoutSettings,
      imageQuality: "medium",
    });
    const request = new Request("http://localhost/api/test", {
      headers: { cookie: authCookie("teacher-1") },
    });

    await expect(aiGatewayFromRequest(request, { user: { findUnique } })).rejects.toThrow("账户 AI 设置无效");
  });
});
