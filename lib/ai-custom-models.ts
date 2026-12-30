import { z } from "zod";
import type { AiGateway, QuickRouterEndpoint } from "./ai-gateway";

const modelName = z.string().trim().max(200).regex(/^[A-Za-z0-9._:/-]*$/);
const routeModels = z.object({ text: modelName.optional(), image: modelName.optional() }).strict();
export const customModelsSchema = z.object({
  "quickrouter-main": routeModels.optional(),
  "quickrouter-direct": routeModels.optional(),
  crazyrouter: routeModels.optional(),
  easy88ai: routeModels.optional(),
  deepseek: z.object({ text: modelName.optional() }).strict().optional(),
}).strict();
export type CustomModels = z.infer<typeof customModelsSchema>;
export type ModelRouteKey = keyof CustomModels;

export function modelRouteKey(gateway: AiGateway, endpoint: QuickRouterEndpoint): Exclude<ModelRouteKey, "deepseek"> {
  return gateway === "quickrouter" ? (endpoint === "direct" ? "quickrouter-direct" : "quickrouter-main") : gateway;
}

export function customTextModel(settings: { customModels?: CustomModels; writingProvider: string; aiGateway: AiGateway; quickRouterEndpoint: QuickRouterEndpoint }) {
  const route = settings.writingProvider === "deepseek-v4-pro" ? "deepseek" : modelRouteKey(settings.aiGateway, settings.quickRouterEndpoint);
  return settings.customModels?.[route]?.text?.trim() || undefined;
}

export function customImageModel(settings: { customModels?: CustomModels; imageGateway: AiGateway; imageQuickRouterEndpoint: QuickRouterEndpoint }) {
  return settings.customModels?.[modelRouteKey(settings.imageGateway, settings.imageQuickRouterEndpoint)]?.image?.trim() || undefined;
}
