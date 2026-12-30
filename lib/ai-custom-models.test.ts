import { describe, expect, test } from "vitest";
import { customModelsSchema, modelRouteKey, customTextModel, customImageModel } from "./ai-custom-models";

describe("account custom API models", () => {
  test("keeps endpoint and capability selections isolated", () => {
    const customModels = { "quickrouter-main": { text: "main-v2", image: "image-c" }, "quickrouter-direct": { text: "direct-v3" }, easy88ai: { image: "image-next" }, deepseek: { text: "deepseek-next" } };
    expect(modelRouteKey("quickrouter", "direct")).toBe("quickrouter-direct");
    expect(customTextModel({ customModels, writingProvider: "gpt-6-sol", aiGateway: "quickrouter", quickRouterEndpoint: "main" })).toBe("main-v2");
    expect(customTextModel({ customModels, writingProvider: "gpt-6-sol", aiGateway: "quickrouter", quickRouterEndpoint: "direct" })).toBe("direct-v3");
    expect(customTextModel({ customModels, writingProvider: "deepseek-v4-pro", aiGateway: "easy88ai", quickRouterEndpoint: "main" })).toBe("deepseek-next");
    expect(customImageModel({ customModels, imageGateway: "easy88ai", imageQuickRouterEndpoint: "main" })).toBe("image-next");
    expect(customImageModel({ customModels, imageGateway: "quickrouter", imageQuickRouterEndpoint: "direct" })).toBeUndefined();
  });
  test("normalizes whitespace and accepts clearing without inventing an override", () => {
    expect(customModelsSchema.parse({ easy88ai: { text: "  org/gpt-next:latest  ", image: "   " } })).toEqual({ easy88ai: { text: "org/gpt-next:latest", image: "" } });
    expect(customTextModel({ customModels: { easy88ai: { text: " " } }, writingProvider: "gpt-6-sol", aiGateway: "easy88ai", quickRouterEndpoint: "main" })).toBeUndefined();
  });
  test.each([{ evil: { text: "model" } }, { easy88ai: { url: "https://example.com" } }, { deepseek: { image: "image" } }, { easy88ai: { text: 2 } }, { easy88ai: { text: "x\ny" } }, { easy88ai: { text: "x".repeat(201) } }])("rejects malformed override maps: %j", (value) => {
    expect(customModelsSchema.safeParse(value).success).toBe(false);
  });
});
