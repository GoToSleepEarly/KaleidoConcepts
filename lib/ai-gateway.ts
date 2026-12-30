import { customTextModel, customImageModel, type CustomModels } from "./ai-custom-models";

export const AI_GATEWAYS = ["quickrouter", "crazyrouter", "easy88ai"] as const;
export type AiGateway = (typeof AI_GATEWAYS)[number];

export const QUICKROUTER_ENDPOINTS = ["main", "direct"] as const;
export type QuickRouterEndpoint = (typeof QUICKROUTER_ENDPOINTS)[number];

export const TEXT_GENERATION_MODELS = ["gpt-5.5", "gpt-5.6-sol", "gpt-6-sol", "deepseek-v4-pro"] as const;
export type TextGenerationModel = (typeof TEXT_GENERATION_MODELS)[number];

export const TEXT_REASONING_EFFORTS = ["low", "medium", "high"] as const;
export type TextReasoningEffort = (typeof TEXT_REASONING_EFFORTS)[number];

export const TEXT_TIMEOUT_DEFAULTS = {
  streamFirstEventSeconds: 360,
  streamIdleSeconds: 360,
  streamMaxDurationSeconds: 1_200,
  nonStreamSeconds: 600,
} as const;

export const TEXT_TIMEOUT_LIMITS = {
  streamFirstEventSeconds: { min: 10, max: 600 },
  streamIdleSeconds: { min: 10, max: 600 },
  streamMaxDurationSeconds: { min: 300, max: 3_600 },
  nonStreamSeconds: { min: 60, max: 1_800 },
} as const;

export const TEXT_OUTPUT_TOKENS = { min: 1024, max: 128_000, default: 16_500 } as const;

export function isTextOutputLimitValid(value: number) {
  return Number.isInteger(value) && value >= TEXT_OUTPUT_TOKENS.min && value <= TEXT_OUTPUT_TOKENS.max;
}

export type TextTimeoutSettings = {
  textStreamFirstEventTimeoutSeconds: number;
  textStreamIdleTimeoutSeconds: number;
  textStreamMaxDurationSeconds: number;
  textNonStreamTimeoutSeconds: number;
};

export const IMAGE_QUALITIES = ["low", "medium", "high"] as const;
export type ImageQuality = (typeof IMAGE_QUALITIES)[number];

export const IMAGE_TIMEOUT_DEFAULT_SECONDS = 600;
export const IMAGE_TIMEOUT_LIMITS = { min: 60, max: 1_800 } as const;

// Legacy IDs remain readable so existing accounts can repair their settings.
export const IMAGE_GENERATION_MODELS = ["gpt-image-2", "gpt-image-2.5-sunburst", "gpt-image-2.5", "gpt-image-2.6"] as const;
export const SELECTABLE_IMAGE_MODELS = ["gpt-image-2.5", "gpt-image-2.6"] as const;
export type ImageGenerationModel = (typeof IMAGE_GENERATION_MODELS)[number];

export const IMAGE_BILLING_MODES = ["metered", "per_image"] as const;
export type ImageBillingMode = (typeof IMAGE_BILLING_MODES)[number];

export type AiProviderSettings = {
  aiGateway: AiGateway;
  quickRouterEndpoint: QuickRouterEndpoint;
};

export type ImageProviderSettings = AiProviderSettings & {
  customModel?: string;
  imageModel: ImageGenerationModel;
  imageBillingMode: ImageBillingMode;
  imageQuality: ImageQuality;
  imageGenerationTimeoutSeconds?: number;
};

export type TextProviderSettings = AiProviderSettings & {
  customModel?: string;
  textReasoningEffort: TextReasoningEffort;
  textMaxOutputTokens: number;
  textStreamingEnabled: boolean;
} & TextTimeoutSettings;

export type AccountAiSettings = {
  customModels?: CustomModels;
  writingProvider: TextGenerationModel;
  aiGateway: AiGateway;
  quickRouterEndpoint: QuickRouterEndpoint;
  imageModel: ImageGenerationModel;
  imageGateway: AiGateway;
  imageQuickRouterEndpoint: QuickRouterEndpoint;
  imageBillingMode: ImageBillingMode;
  textReasoningEffort: TextReasoningEffort;
  textMaxOutputTokens: number;
  textStreamingEnabled: boolean;
  textStreamFirstEventTimeoutSeconds: number;
  textStreamIdleTimeoutSeconds: number;
  textStreamMaxDurationSeconds: number;
  textNonStreamTimeoutSeconds: number;
  imageQuality: ImageQuality;
  imageGenerationTimeoutSeconds: number;
};

export type AiProviderSettingsInput = AiGateway | AiProviderSettings;

export const quickRouterEndpointLabels: Record<QuickRouterEndpoint, string> = {
  main: "主站",
  direct: "直连",
};

export const quickRouterEndpointUrls: Record<QuickRouterEndpoint, string> = {
  main: "https://api.quickrouter.ai",
  direct: "https://api.quickrouter.us",
};

export const aiGatewayLabels: Record<AiGateway, string> = {
  quickrouter: "QuickRouter",
  crazyrouter: "Crazyrouter",
  easy88ai: "Easy88AI",
};

export const textModelLabels: Record<TextGenerationModel, string> = {
  "gpt-5.5": "GPT-5.5",
  "gpt-5.6-sol": "GPT-5.6 Sol",
  "gpt-6-sol": "GPT-6 Sol",
  "deepseek-v4-pro": "DeepSeek V4 Pro",
};

export const imageModelLabels: Record<ImageGenerationModel, string> = {
  "gpt-image-2": "GPT Image 2",
  "gpt-image-2.5-sunburst": "GPT Image 2.5 Sunburst",
  "gpt-image-2.5": "GPT Image 2.5",
  "gpt-image-2.6": "GPT Image 2.6",
};

export const imageBillingModeLabels: Record<ImageBillingMode, string> = {
  metered: "按量计费",
  per_image: "按次计费",
};

export const textReasoningEffortLabels: Record<TextReasoningEffort, string> = {
  low: "低",
  medium: "中",
  high: "高",
};

export const imageQualityLabels: Record<ImageQuality, string> = {
  low: "中",
  medium: "高",
  high: "极高",
};

const textModelCapabilities: Record<TextGenerationModel, { reasoningEfforts: readonly TextReasoningEffort[] }> = {
  "gpt-5.5": { reasoningEfforts: TEXT_REASONING_EFFORTS },
  "gpt-5.6-sol": { reasoningEfforts: TEXT_REASONING_EFFORTS },
  "gpt-6-sol": { reasoningEfforts: TEXT_REASONING_EFFORTS },
  "deepseek-v4-pro": { reasoningEfforts: TEXT_REASONING_EFFORTS },
};

export function reasoningEffortsForModel(model: TextGenerationModel) {
  return [...textModelCapabilities[model].reasoningEfforts];
}

export const aiGatewayDescriptions: Record<AiGateway, string> = {
  quickrouter: "支持主站与直连两条预置线路。",
  crazyrouter: "使用 Crazyrouter 的 OpenAI 兼容接口。",
  easy88ai: "使用 Easy88AI 的 OpenAI 兼容接口。",
};

const gatewayBaseUrls: Record<Exclude<AiGateway, "quickrouter">, string> = {
  crazyrouter: "https://api.crazyrouter.com",
  easy88ai: "https://api.easy88ai.com",
};

export type TextModelAliases = Partial<Record<AiGateway, Partial<Record<TextGenerationModel, string>>>>;

// Only add an entry after the gateway's free model-list endpoint or official docs prove
// that its upstream name differs from the product's canonical model name.
export const textModelAliases: TextModelAliases = {};

export function normalizeAiProviderSettings(input: AiProviderSettingsInput = "quickrouter"): AiProviderSettings {
  return typeof input === "string" ? { aiGateway: input, quickRouterEndpoint: "main" } : input;
}

export function aiProviderBaseUrl(input: AiProviderSettingsInput) {
  const settings = normalizeAiProviderSettings(input);
  return settings.aiGateway === "quickrouter" ? quickRouterEndpointUrls[settings.quickRouterEndpoint] : gatewayBaseUrls[settings.aiGateway];
}

export function upstreamTextModel(model: TextGenerationModel, gateway: AiGateway, aliases: TextModelAliases = textModelAliases) {
  if (!isTextSelectionSupported(model, gateway)) throw new Error("文本模型与提供方不兼容，请在高级设置中重新选择");
  return aliases[gateway]?.[model] ?? model;
}

export function isTextSelectionSupported(model: TextGenerationModel, gateway: AiGateway) {
  if (!TEXT_GENERATION_MODELS.includes(model) || !AI_GATEWAYS.includes(gateway)) return false;
  if (model === "gpt-6-sol") return gateway === "easy88ai";
  if (model === "gpt-5.6-sol") return gateway !== "easy88ai";
  return true;
}

const imageUpstreamModels: Record<ImageGenerationModel, Record<AiGateway, Partial<Record<ImageBillingMode, string>>>> = {
  "gpt-image-2": {
    quickrouter: { metered: "gpt-image-2", per_image: "gpt-image-2-c" },
    crazyrouter: { metered: "gpt-image-2-t", per_image: "gpt-image-2" },
    easy88ai: { per_image: "gpt-image-2" },
  },
  "gpt-image-2.5-sunburst": {
    quickrouter: { metered: "gpt-image-2.5-sunburst", per_image: "gpt-image-2.5-sunburst-c" },
    crazyrouter: { per_image: "gpt-image-2.5-sunburst" },
    easy88ai: {},
  },
  "gpt-image-2.5": {
    quickrouter: {},
    crazyrouter: {},
    easy88ai: { per_image: "gpt-image-2.5" },
  },
  "gpt-image-2.6": {
    quickrouter: {},
    crazyrouter: {},
    easy88ai: { per_image: "gpt-image-2.6" },
  },
};

export function billingModesForImageSelection(model: ImageGenerationModel, gateway: AiGateway) {
  const routes = imageUpstreamModels[model]?.[gateway];
  return IMAGE_BILLING_MODES.filter((mode) => Boolean(routes?.[mode]));
}

export function imageGatewaysForModel(model: ImageGenerationModel) {
  return AI_GATEWAYS.filter((gateway) => billingModesForImageSelection(model, gateway).length > 0);
}

export function upstreamImageModel(model: ImageGenerationModel, gateway: AiGateway, billingMode: ImageBillingMode, customModel?: string) {
  if (customModel?.trim()) return customModel.trim();
  const upstream = imageUpstreamModels[model]?.[gateway]?.[billingMode];
  if (!upstream) throw new Error("图片模型、提供方与计费方式不兼容");
  return upstream;
}

export function isImageSelectionSupported(model: ImageGenerationModel, gateway: AiGateway, billingMode: ImageBillingMode) {
  return Boolean(imageUpstreamModels[model]?.[gateway]?.[billingMode]);
}

export function imageQualityForSelection(model: ImageGenerationModel, gateway: AiGateway, billingMode: ImageBillingMode, requested: ImageQuality, customModel?: string): ImageQuality {
  return upstreamImageModel(model, gateway, billingMode, customModel).toLowerCase().split("/").at(-1) === "gpt-image-2-c" ? "high" : requested;
}

export function parseAiGateway(value: unknown): AiGateway {
  return AI_GATEWAYS.includes(value as AiGateway) ? (value as AiGateway) : "quickrouter";
}

export function textProviderSettings(settings: AccountAiSettings): TextProviderSettings {
  return {
    ...(customTextModel(settings) ? { customModel: customTextModel(settings) } : {}),
    aiGateway: settings.aiGateway,
    quickRouterEndpoint: settings.quickRouterEndpoint,
    textReasoningEffort: settings.textReasoningEffort,
    textMaxOutputTokens: settings.textMaxOutputTokens,
    textStreamingEnabled: settings.textStreamingEnabled,
    textStreamFirstEventTimeoutSeconds: settings.textStreamFirstEventTimeoutSeconds,
    textStreamIdleTimeoutSeconds: settings.textStreamIdleTimeoutSeconds,
    textStreamMaxDurationSeconds: settings.textStreamMaxDurationSeconds,
    textNonStreamTimeoutSeconds: settings.textNonStreamTimeoutSeconds,
  };
}

export function defaultTextTimeoutSettings(): TextTimeoutSettings {
  return {
    textStreamFirstEventTimeoutSeconds: TEXT_TIMEOUT_DEFAULTS.streamFirstEventSeconds,
    textStreamIdleTimeoutSeconds: TEXT_TIMEOUT_DEFAULTS.streamIdleSeconds,
    textStreamMaxDurationSeconds: TEXT_TIMEOUT_DEFAULTS.streamMaxDurationSeconds,
    textNonStreamTimeoutSeconds: TEXT_TIMEOUT_DEFAULTS.nonStreamSeconds,
  };
}

export function isTextTimeoutSettingsValid(settings: TextTimeoutSettings) {
  const inRange = (value: number, limits: { min: number; max: number }) => Number.isInteger(value) && value >= limits.min && value <= limits.max;
  return inRange(settings.textStreamFirstEventTimeoutSeconds, TEXT_TIMEOUT_LIMITS.streamFirstEventSeconds)
    && inRange(settings.textStreamIdleTimeoutSeconds, TEXT_TIMEOUT_LIMITS.streamIdleSeconds)
    && inRange(settings.textStreamMaxDurationSeconds, TEXT_TIMEOUT_LIMITS.streamMaxDurationSeconds)
    && inRange(settings.textNonStreamTimeoutSeconds, TEXT_TIMEOUT_LIMITS.nonStreamSeconds)
    && settings.textStreamMaxDurationSeconds > settings.textStreamFirstEventTimeoutSeconds
    && settings.textStreamMaxDurationSeconds > settings.textStreamIdleTimeoutSeconds;
}

export function imageProviderSettings(settings: AccountAiSettings): ImageProviderSettings {
  return {
    ...(customImageModel(settings) ? { customModel: customImageModel(settings) } : {}),
    aiGateway: settings.imageGateway,
    quickRouterEndpoint: settings.imageQuickRouterEndpoint,
    imageModel: settings.imageModel,
    imageBillingMode: settings.imageBillingMode,
    imageQuality: imageQualityForSelection(settings.imageModel, settings.imageGateway, settings.imageBillingMode, settings.imageQuality, customImageModel(settings)),
    imageGenerationTimeoutSeconds: settings.imageGenerationTimeoutSeconds,
  };
}

export function isImageTimeoutValid(value: number) {
  return Number.isInteger(value) && value >= IMAGE_TIMEOUT_LIMITS.min && value <= IMAGE_TIMEOUT_LIMITS.max;
}
