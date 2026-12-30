import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { createSignedAuthSession } from "@/lib/server/auth-session-cookie";
import { GET, PATCH } from "./route";

const findUnique = vi.hoisted(() => vi.fn());
const update = vi.hoisted(() => vi.fn());
const timeoutSettings = {
  textMaxOutputTokens: 24000,
  textStreamFirstEventTimeoutSeconds: 120,
  textStreamIdleTimeoutSeconds: 180,
  textStreamMaxDurationSeconds: 1_200,
  textNonStreamTimeoutSeconds: 600,
  imageGenerationTimeoutSeconds: 600,
};

function authCookie(userId = "user-1") {
  return `kaleido.user-id=${createSignedAuthSession(userId)}`;
}

vi.mock("@/lib/server/db", () => ({
  getDb: vi.fn(() => ({ user: { findUnique, update } })),
}));

describe("account AI gateway route", () => {
  test.each([1023, 128001, 16500.5, "16500", null])("rejects invalid output limit %s", async (textMaxOutputTokens) => {
    const response = await PATCH(new Request("http://localhost/api/account/ai-gateway", {
      method: "PATCH", headers: { cookie: authCookie() },
      body: JSON.stringify({ aiGateway: "easy88ai", textMaxOutputTokens }),
    }));
    expect(response.status).toBe(400);
    expect(update).not.toHaveBeenCalled();
  });

  test("saves custom models atomically and restores compatibility checks when cleared", async () => {
    const current = { writingProvider: "gpt-6-sol", aiGateway: "quickrouter", quickRouterEndpoint: "main", imageModel: "gpt-image-2.6", imageGateway: "crazyrouter", imageQuickRouterEndpoint: "main", imageBillingMode: "per_image", imageQuality: "medium", ...timeoutSettings };
    findUnique.mockResolvedValue(current);
    update.mockImplementation(async ({ data }) => ({ ...current, ...data }));
    const send = (customModels?: unknown) => PATCH(new Request("http://localhost/api/account/ai-gateway", { method: "PATCH", headers: { cookie: authCookie() }, body: JSON.stringify({ aiGateway: "quickrouter", ...(customModels === undefined ? {} : { customModels }) }) }));
    const response = await send({ "quickrouter-main": { text: " new-text " }, crazyrouter: { image: "new-image-c" } });
    expect(response.status).toBe(200);
    const saved = await response.json();
    expect(saved.textMaxOutputTokens).toBe(24000);
    expect(saved.customModels).toEqual({ "quickrouter-main": { text: "new-text" }, crazyrouter: { image: "new-image-c" } });
    findUnique.mockResolvedValue({ ...current, customModels: saved.customModels });
    expect((await send()).status).toBe(200);
    update.mockClear();
    expect((await send({})).status).toBe(400);
    expect((await send({ easy88ai: { text: "bad model" } })).status).toBe(400);
    expect(update).not.toHaveBeenCalled();
  });
  test.each(["gpt-5.6-sol", "gpt-6-sol"])("rejects invalid text provider pairing: %s", async (model) => {
    findUnique.mockResolvedValue({ writingProvider: model });
    const response = await PATCH(new Request("http://localhost/api/account/ai-gateway", {
      method: "PATCH", headers: { cookie: authCookie() },
      body: JSON.stringify({ writingProvider: model, aiGateway: model === "gpt-6-sol" ? "quickrouter" : "easy88ai" }),
    }));
    expect(response.status).toBe(400);
    expect(update).not.toHaveBeenCalled();
  });
  beforeEach(() => {
    vi.stubEnv("AUTH_SESSION_SECRET", "test-session-secret-with-at-least-32-characters");
    findUnique.mockReset();
    update.mockReset();
  });

  afterEach(() => vi.unstubAllEnvs());

  test("GET reads the current gateway from the authenticated user's database row", async () => {
    findUnique.mockResolvedValue({
      id: "user-1",
      writingProvider: "deepseek-v4-pro",
      aiGateway: "crazyrouter",
      quickRouterEndpoint: "direct",
      imageModel: "gpt-image-2",
      imageGateway: "quickrouter",
      imageQuickRouterEndpoint: "main",
      imageBillingMode: "per_image",
      textReasoningEffort: "high",
      textStreamingEnabled: true,
      ...timeoutSettings,
      imageQuality: "high",
    });
    const response = await GET(
      new Request("http://localhost/api/account/ai-gateway", {
        headers: { cookie: authCookie() },
      }),
    );

    await expect(response.json()).resolves.toEqual({ customModels: {},
      writingProvider: "deepseek-v4-pro",
      aiGateway: "crazyrouter",
      quickRouterEndpoint: "direct",
      imageModel: "gpt-image-2",
      imageGateway: "quickrouter",
      imageQuickRouterEndpoint: "main",
      imageBillingMode: "per_image",
      textReasoningEffort: "high",
      textStreamingEnabled: true,
      ...timeoutSettings,
      imageQuality: "high",
    });
    expect(findUnique).toHaveBeenCalledWith({ where: { id: "user-1" } });
  });

  test("PATCH updates the database without storing the gateway in a cookie", async () => {
    findUnique.mockResolvedValue({
      id: "user-1",
      writingProvider: "gpt-5.6-sol",
      aiGateway: "quickrouter",
      quickRouterEndpoint: "main",
      imageModel: "gpt-image-2",
      imageGateway: "quickrouter",
      imageQuickRouterEndpoint: "main",
      imageBillingMode: "metered",
      textReasoningEffort: "medium",
      textStreamingEnabled: true,
      ...timeoutSettings,
      imageQuality: "medium",
    });
    update.mockResolvedValue({
      id: "user-1",
      writingProvider: "deepseek-v4-pro",
      aiGateway: "crazyrouter",
      quickRouterEndpoint: "direct",
      imageModel: "gpt-image-2",
      imageGateway: "quickrouter",
      imageQuickRouterEndpoint: "direct",
      imageBillingMode: "per_image",
      textReasoningEffort: "high",
      textStreamingEnabled: false,
      ...timeoutSettings,
      imageQuality: "high",
    });
    const response = await PATCH(
      new Request("http://localhost/api/account/ai-gateway", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          cookie: authCookie(),
        },
        body: JSON.stringify({
          writingProvider: "deepseek-v4-pro",
          aiGateway: "crazyrouter",
          quickRouterEndpoint: "direct",
          imageModel: "gpt-image-2",
          imageGateway: "quickrouter",
          imageQuickRouterEndpoint: "direct",
          imageBillingMode: "per_image",
          textReasoningEffort: "high",
          textStreamingEnabled: false,
          ...timeoutSettings,
          imageQuality: "low",
        }),
      }),
    );

    await expect(response.json()).resolves.toEqual({ customModels: {},
      writingProvider: "deepseek-v4-pro",
      aiGateway: "crazyrouter",
      quickRouterEndpoint: "direct",
      imageModel: "gpt-image-2",
      imageGateway: "quickrouter",
      imageQuickRouterEndpoint: "direct",
      imageBillingMode: "per_image",
      textReasoningEffort: "high",
      textStreamingEnabled: false,
      ...timeoutSettings,
      imageQuality: "high",
    });
    expect(update).toHaveBeenCalledWith({
      where: { id: "user-1" },
      data: { customModels: {},
        writingProvider: "deepseek-v4-pro",
        aiGateway: "crazyrouter",
        quickRouterEndpoint: "direct",
        imageModel: "gpt-image-2",
        imageGateway: "quickrouter",
        imageQuickRouterEndpoint: "direct",
        imageBillingMode: "per_image",
        textReasoningEffort: "high",
        textStreamingEnabled: false,
        ...timeoutSettings,
        imageQuality: "high",
      },
    });
    expect(response.headers.get("set-cookie")).toBeNull();
  });

  test("PATCH preserves the endpoint for a cached client that only sends the gateway", async () => {
    findUnique.mockResolvedValue({
      id: "user-1",
      writingProvider: "deepseek-v4-pro",
      aiGateway: "quickrouter",
      quickRouterEndpoint: "direct",
      imageModel: "gpt-image-2",
      imageGateway: "crazyrouter",
      imageQuickRouterEndpoint: "main",
      imageBillingMode: "per_image",
      imageQuality: "high",
      textReasoningEffort: "medium",
      textStreamingEnabled: true,
      ...timeoutSettings,
    });
    update.mockResolvedValue({
      id: "user-1",
      writingProvider: "deepseek-v4-pro",
      aiGateway: "crazyrouter",
      quickRouterEndpoint: "direct",
      imageModel: "gpt-image-2",
      imageGateway: "crazyrouter",
      imageQuickRouterEndpoint: "main",
      imageBillingMode: "per_image",
      imageQuality: "high",
      textReasoningEffort: "medium",
      textStreamingEnabled: true,
      ...timeoutSettings,
    });

    const response = await PATCH(
      new Request("http://localhost/api/account/ai-gateway", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          cookie: authCookie(),
        },
        body: JSON.stringify({ aiGateway: "crazyrouter" }),
      }),
    );

    expect(response.status).toBe(200);
    expect(update).toHaveBeenCalledWith({
      where: { id: "user-1" },
      data: { customModels: {},
        writingProvider: "deepseek-v4-pro",
        aiGateway: "crazyrouter",
        quickRouterEndpoint: "direct",
        imageModel: "gpt-image-2",
        imageGateway: "crazyrouter",
        imageQuickRouterEndpoint: "main",
        imageBillingMode: "per_image",
        imageQuality: "high",
        textReasoningEffort: "medium",
        textStreamingEnabled: true,
        ...timeoutSettings,
      },
    });
  });

  test("PATCH rejects an image model and gateway combination that is not preset", async () => {
    findUnique.mockResolvedValue({
      id: "user-1",
      writingProvider: "gpt-5.6-sol",
      aiGateway: "quickrouter",
      quickRouterEndpoint: "main",
      imageModel: "gpt-image-2",
      imageGateway: "quickrouter",
      imageQuickRouterEndpoint: "main",
      imageBillingMode: "metered",
      ...timeoutSettings,
    });

    const response = await PATCH(
      new Request("http://localhost/api/account/ai-gateway", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          cookie: authCookie(),
        },
        body: JSON.stringify({
          aiGateway: "quickrouter",
          imageModel: "gpt-image-2.5-sunburst",
          imageGateway: "crazyrouter",
          imageBillingMode: "metered",
        }),
      }),
    );

    expect(response.status).toBe(400);
    expect(update).not.toHaveBeenCalled();
  });

  test("PATCH accepts Easy88AI for the standard image model", async () => {
    findUnique.mockResolvedValue({ id: "user-1", writingProvider: "gpt-6-sol", aiGateway: "easy88ai", quickRouterEndpoint: "main", imageModel: "gpt-image-2", imageGateway: "quickrouter", imageQuickRouterEndpoint: "main", imageBillingMode: "metered", ...timeoutSettings });
    update.mockResolvedValue({ id: "user-1", writingProvider: "gpt-6-sol", aiGateway: "easy88ai", quickRouterEndpoint: "main", imageModel: "gpt-image-2", imageGateway: "easy88ai", imageQuickRouterEndpoint: "main", imageBillingMode: "per_image", ...timeoutSettings });

    const response = await PATCH(
      new Request("http://localhost/api/account/ai-gateway", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", cookie: authCookie() },
        body: JSON.stringify({ aiGateway: "easy88ai", imageModel: "gpt-image-2", imageGateway: "easy88ai", imageBillingMode: "per_image" }),
      }),
    );

    expect(response.status).toBe(200);
    expect(update).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ imageModel: "gpt-image-2", imageGateway: "easy88ai" }) }));
  });

  test("PATCH rejects a stream hard limit that is not greater than its activity timeouts", async () => {
    findUnique.mockResolvedValue({ id: "user-1", writingProvider: "gpt-6-sol", aiGateway: "easy88ai", quickRouterEndpoint: "main", imageModel: "gpt-image-2", imageGateway: "quickrouter", imageQuickRouterEndpoint: "main", imageBillingMode: "metered", ...timeoutSettings });

    const response = await PATCH(new Request("http://localhost/api/account/ai-gateway", {
      method: "PATCH",
      headers: { "Content-Type": "application/json", cookie: authCookie() },
      body: JSON.stringify({ aiGateway: "easy88ai", textStreamIdleTimeoutSeconds: 600, textStreamMaxDurationSeconds: 300 }),
    }));

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({ message: expect.stringContaining("最长运行时间") });
    expect(update).not.toHaveBeenCalled();
  });
});
