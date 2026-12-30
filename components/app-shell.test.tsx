import "@testing-library/jest-dom/vitest";
import React from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeAll, beforeEach, describe, expect, test, vi } from "vitest";

import { AppShell } from "@/components/app-shell";

const { pathnameMock, replace } = vi.hoisted(() => ({
  pathnameMock: vi.fn(() => "/courses"),
  replace: vi.fn(),
}));

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function close() {
    this.removeAttribute("open");
  };
});

vi.mock("next/navigation", () => ({
  usePathname: () => pathnameMock(),
  useRouter: () => ({ replace }),
}));

describe("AppShell account menu", () => {
  test("saves channel-specific model overrides and clears one without changing the other", async () => {
    const saved = { writingProvider: "gpt-6-sol", aiGateway: "easy88ai", quickRouterEndpoint: "main", imageModel: "gpt-image-2.5", imageGateway: "easy88ai", imageQuickRouterEndpoint: "main", imageBillingMode: "per_image", customModels: { easy88ai: { text: "easy-next" }, "quickrouter-direct": { text: "direct-next" } } };
    const request = vi.fn(async (_url: unknown, init?: RequestInit) => Response.json(init?.method === "PATCH" ? { ...saved, ...JSON.parse(String(init.body)) } : saved));
    vi.stubGlobal("fetch", request);
    render(<AppShell><div>课程内容</div></AppShell>);
    fireEvent.click(screen.getByRole("button", { name: "用户菜单" }));
    fireEvent.click(screen.getByRole("button", { name: "高级设置" }));
    await screen.findByText("自定义模型配置");
    const details = screen.getByText("自定义模型配置").closest("details")!;
    details.open = true;
    fireEvent(details, new Event("toggle"));
    expect(screen.getByLabelText("文本 API 模型名")).toHaveValue("easy-next");
    fireEvent.change(screen.getByRole("combobox", { name: "文本提供方" }), { target: { value: "quickrouter-direct" } });
    expect(screen.getByLabelText("文本 API 模型名")).toHaveValue("direct-next");
    fireEvent.change(screen.getByLabelText("文本 API 模型名"), { target: { value: "direct-new" } });
    fireEvent.change(screen.getByRole("combobox", { name: "文本提供方" }), { target: { value: "easy88ai" } });
    expect(screen.getByLabelText("文本 API 模型名")).toHaveValue("easy-next");
    fireEvent.change(screen.getByLabelText("文本 API 模型名"), { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "保存设置" }));
    await waitFor(() => expect(request).toHaveBeenCalledTimes(2));
    expect(JSON.parse(String(request.mock.calls[1][1]?.body)).customModels).toEqual({ easy88ai: { text: "" }, "quickrouter-direct": { text: "direct-new" } });
  });
  test("repairs an unsupported image route without silently switching providers", async () => {
    const request = vi.fn(async () => Response.json({
      writingProvider: "gpt-6-sol", aiGateway: "easy88ai", quickRouterEndpoint: "main",
      imageModel: "gpt-image-2.5-sunburst", imageGateway: "easy88ai", imageQuickRouterEndpoint: "main",
      imageBillingMode: "per_image", imageQuality: "medium",
    }));
    vi.stubGlobal("fetch", request);
    render(<AppShell><div>课程内容</div></AppShell>);
    fireEvent.click(screen.getByRole("button", { name: "用户菜单" }));
    fireEvent.click(screen.getByRole("button", { name: "高级设置" }));
    await screen.findByText("图片模型与提供方或计费方式不兼容，请在图片生成中重新选择。");
    fireEvent.click(screen.getByRole("button", { name: /^图片生成/ }));
    fireEvent.change(screen.getByRole("combobox", { name: "图片模型" }), { target: { value: "gpt-image-2.6" } });
    const providers = screen.getByRole("combobox", { name: "图片提供方" });
    expect(within(providers).getAllByRole("option").map((option) => option.getAttribute("value"))).toEqual(["easy88ai"]);
    expect(screen.queryByText("图片模型与提供方或计费方式不兼容，请在图片生成中重新选择。")).not.toBeInTheDocument();
    expect(request).toHaveBeenCalledTimes(1);
  });
  beforeEach(() => {
    replace.mockClear();
    pathnameMock.mockReturnValue("/courses");
    vi.unstubAllGlobals();
  });

  test("provides a touch-safe navigation drawer below desktop width", () => {
    render(
      <AppShell>
        <div>课程内容</div>
      </AppShell>,
    );

    const menuButton = screen.getByRole("button", { name: "打开主导航" });
    expect(menuButton).toHaveClass("lg:hidden", "min-h-11", "min-w-11");
    expect(screen.getByTestId("app-shell-route-heading")).toHaveClass("flex-1", "sm:shrink-0");
    expect(screen.getByTestId("account-menu-anchor")).toHaveClass("w-11", "sm:w-40");

    fireEvent.click(menuButton);

    const mobileNavigation = screen.getByRole("navigation", {
      name: "移动端主导航",
    });
    expect(mobileNavigation).toHaveClass("lg:hidden");
    expect(within(mobileNavigation).getByRole("link", { name: /课程列表/ })).toHaveAttribute("href", "/courses");
    expect(within(mobileNavigation).getByRole("button", { name: "关闭主导航" })).toHaveClass("min-h-11", "min-w-11");
  });

  test("gives Step 2 through Step 4 bounded viewports while keeping ordinary pages naturally scrollable", () => {
    pathnameMock.mockReturnValue("/courses/course-1/create/story-outline");
    const view = render(
      <AppShell>
        <div>故事大纲内容</div>
      </AppShell>,
    );

    expect(screen.getByTestId("app-shell-root")).toHaveClass("h-dvh", "overflow-hidden");
    expect(screen.getByRole("main")).toHaveClass("min-h-0", "overflow-hidden");

    view.unmount();
    pathnameMock.mockReturnValue("/courses/course-1/create/teaching-plan");
    const teachingPlanView = render(
      <AppShell>
        <div>教学规划内容</div>
      </AppShell>,
    );
    expect(screen.getByTestId("app-shell-root")).toHaveClass("h-dvh", "overflow-hidden");
    expect(screen.getByRole("main")).toHaveClass("min-h-0", "overflow-hidden");

    teachingPlanView.unmount();
    pathnameMock.mockReturnValue("/courses/course-1/create/content");
    const contentView = render(
      <AppShell>
        <div>文案与练习内容</div>
      </AppShell>,
    );
    expect(screen.getByTestId("app-shell-root")).toHaveClass("h-dvh", "overflow-hidden");
    expect(screen.getByRole("main")).toHaveClass("min-h-0", "overflow-hidden");

    contentView.unmount();
    pathnameMock.mockReturnValue("/courses");
    render(
      <AppShell>
        <div>课程内容</div>
      </AppShell>,
    );
    expect(screen.getByTestId("app-shell-root")).not.toHaveClass("h-dvh", "overflow-hidden");
  });

  test("keeps the course step portal visible on phones without pushing the account menu off screen", () => {
    pathnameMock.mockReturnValue("/courses/course-1/create/content");

    render(
      <AppShell>
        <div>课程内容</div>
      </AppShell>,
    );

    const progressSlot = document.getElementById("course-create-progress-slot");
    expect(progressSlot).toHaveClass("order-last", "w-full", "sm:order-none", "sm:flex-1");
    expect(progressSlot).not.toHaveClass("hidden");
    expect(screen.getByTestId("app-shell-route-heading")).toHaveClass("flex-1", "sm:flex-none");
    expect(screen.getByTestId("account-menu-anchor")).toHaveClass("w-11", "shrink-0");
  });

  test("aligns the menu to its trigger and closes on Escape or outside click", () => {
    render(
      <AppShell>
        <div>课程内容</div>
      </AppShell>,
    );

    const trigger = screen.getByRole("button", { name: "用户菜单" });
    fireEvent.click(trigger);
    expect(screen.getByTestId("account-menu")).toHaveClass("w-full");

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByTestId("account-menu")).not.toBeInTheDocument();

    fireEvent.click(trigger);
    fireEvent.mouseDown(document.body);
    expect(screen.queryByTestId("account-menu")).not.toBeInTheDocument();
  });

  test("uses an extensible category layout and saves text runtime settings", async () => {
    const saved = {
      writingProvider: "gpt-5.6-sol" as const,
      aiGateway: "easy88ai" as const,
      quickRouterEndpoint: "main" as const,
      imageModel: "gpt-image-2" as const,
      imageGateway: "quickrouter" as const,
      imageQuickRouterEndpoint: "main" as const,
      imageBillingMode: "per_image" as const,
      textReasoningEffort: "medium" as const,
      textStreamingEnabled: true,
      textStreamFirstEventTimeoutSeconds: 120,
      textStreamIdleTimeoutSeconds: 180,
      textStreamMaxDurationSeconds: 1_200,
      textNonStreamTimeoutSeconds: 600,
      imageQuality: "high" as const,
      imageGenerationTimeoutSeconds: 600,
    };
    const request = vi.fn(async () => Response.json(saved));
    vi.stubGlobal("fetch", request);
    render(
      <AppShell>
        <div>课程内容</div>
      </AppShell>,
    );

    fireEvent.click(screen.getByRole("button", { name: "用户菜单" }));
    fireEvent.click(screen.getByRole("button", { name: "高级设置" }));
    await waitFor(() =>
      expect(request).toHaveBeenCalledWith(
        "/api/account/ai-gateway",
        expect.objectContaining({
          method: "GET",
          cache: "no-store",
        }),
      ),
    );
    const advancedSettingsDialog = screen.getByRole("dialog", { name: "高级设置" });
    expect(advancedSettingsDialog).toHaveClass("h-[min(720px,calc(100dvh-2rem))]");
    expect(advancedSettingsDialog.querySelector(".overflow-y-auto")).toBeInTheDocument();
    expect(screen.getByTestId("advanced-settings-layout")).toHaveClass("md:grid-cols-[192px_minmax(0,1fr)]", "md:gap-0");
    const settingsNavigation = screen.getByRole("navigation", { name: "高级设置分类" });
    expect(settingsNavigation).toHaveClass("grid-cols-2", "md:block", "md:border-r", "md:bg-[#F7F5FB]", "md:pr-0");
    const textCategory = within(settingsNavigation).getByRole("button", { name: /^文本生成/ });
    expect(textCategory).toHaveClass("w-full", "md:min-h-14", "md:rounded-r-none", "md:border-r-0");
    expect(within(textCategory).getByText("文本生成")).toHaveClass("text-sm", "font-semibold");
    const textSettings = screen.getByRole("region", { name: "文本生成" });
    expect(within(textSettings).getByRole("heading", { name: "文本生成", level: 3 })).toHaveClass("text-lg", "font-semibold");
    expect(within(textSettings).getByRole("heading", { name: "模型配置", level: 4 })).toHaveClass("text-sm", "font-semibold");
    expect(within(textSettings).getByRole("heading", { name: "生成偏好", level: 4 })).toHaveClass("text-sm", "font-semibold");
    expect(within(textSettings).getByText("思考强度")).toHaveClass("text-[13px]", "font-medium");
    expect(screen.getByTestId("reasoning-options")).toHaveClass("h-11", "border", "bg-[#F1EFF6]");
    fireEvent.change(within(textSettings).getByRole("combobox", { name: "文本模型" }), { target: { value: "deepseek-v4-pro" } });
    expect(within(textSettings).getByRole("combobox", { name: "文本提供方" })).toHaveValue("deepseek");
    fireEvent.click(within(textSettings).getByRole("radio", { name: "高" }));
    expect(within(textSettings).getByRole("radio", { name: "高" })).toHaveClass("border-primary-200", "bg-white", "text-primary");
    expect(screen.getByTestId("streaming-control")).toHaveClass("h-11", "border", "bg-white");
    expect(screen.getByTestId("streaming-state")).toHaveTextContent("已开启");
    expect(screen.getByTestId("streaming-track")).toHaveClass("h-6", "w-10", "bg-primary-50");
    expect(screen.getByTestId("streaming-thumb")).toHaveClass("size-[18px]", "translate-x-4", "bg-primary");
    expect(within(textSettings).getByRole("spinbutton", { name: "首个上游响应 秒" })).toHaveValue(120);
    expect(within(textSettings).getByRole("spinbutton", { name: "上游活动空闲 秒" })).toHaveValue(180);
    expect(within(textSettings).getByRole("spinbutton", { name: "最长运行 分钟" })).toHaveValue(20);
    expect(within(textSettings).queryByRole("spinbutton", { name: "图片生成最长等待 分钟" })).not.toBeInTheDocument();
    fireEvent.click(within(settingsNavigation).getByRole("button", { name: /^图片生成/ }));
    const imageSettings = screen.getByRole("region", { name: "图片生成" });
    expect(within(imageSettings).getByRole("spinbutton", { name: "图片生成最长等待 分钟" })).toHaveValue(10);
    fireEvent.click(textCategory);
    const textSettingsAfterTab = screen.getByRole("region", { name: "文本生成" });
    const limit = within(textSettingsAfterTab).getByRole("spinbutton", { name: "最大输出 Tokens" });
    expect(limit).toHaveValue(16500);
    fireEvent.change(limit, { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "保存设置" }));
    expect(request).toHaveBeenCalledTimes(1);
    fireEvent.change(limit, { target: { value: "24000" } });
    const streamingSwitchAfterTab = within(textSettingsAfterTab).getByRole("switch", { name: "流式返回" });
    fireEvent.change(within(textSettingsAfterTab).getByRole("spinbutton", { name: "首个上游响应 秒" }), { target: { value: "150" } });
    fireEvent.change(within(textSettingsAfterTab).getByRole("spinbutton", { name: "上游活动空闲 秒" }), { target: { value: "240" } });
    fireEvent.change(within(textSettingsAfterTab).getByRole("spinbutton", { name: "最长运行 分钟" }), { target: { value: "25" } });
    fireEvent.click(streamingSwitchAfterTab);
    expect(screen.getByTestId("streaming-state")).toHaveTextContent("已关闭");
    expect(screen.getByTestId("streaming-track")).toHaveClass("bg-slate-200");
    expect(screen.getByTestId("streaming-thumb")).toHaveClass("translate-x-0", "bg-white");
    fireEvent.change(within(textSettingsAfterTab).getByRole("spinbutton", { name: "非流式请求总时限 分钟" }), { target: { value: "12" } });
    fireEvent.click(screen.getByRole("button", { name: "保存设置" }));

    await waitFor(() =>
      expect(request).toHaveBeenCalledWith(
        "/api/account/ai-gateway",
        expect.objectContaining({
          method: "PATCH",
          body: JSON.stringify({ customModels: {},
            writingProvider: "deepseek-v4-pro",
            aiGateway: "easy88ai",
            quickRouterEndpoint: "main",
            imageModel: "gpt-image-2",
            imageGateway: "quickrouter",
            imageQuickRouterEndpoint: "main",
            imageBillingMode: "per_image",
            textReasoningEffort: "high",
            textMaxOutputTokens: 24000,
            textStreamingEnabled: false,
            textStreamFirstEventTimeoutSeconds: 150,
            textStreamIdleTimeoutSeconds: 240,
            textStreamMaxDurationSeconds: 1500,
            textNonStreamTimeoutSeconds: 720,
            imageQuality: "high",
            imageGenerationTimeoutSeconds: 600,
          }),
        }),
      ),
    );
  });

  test("loads saved settings and exposes compatible providers through selects", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json({
          writingProvider: "deepseek-v4-pro",
          aiGateway: "crazyrouter",
          quickRouterEndpoint: "main",
          imageModel: "gpt-image-2",
          imageGateway: "easy88ai",
          imageQuickRouterEndpoint: "direct",
          imageBillingMode: "per_image",
          textReasoningEffort: "low",
          textStreamingEnabled: false,
          textStreamFirstEventTimeoutSeconds: 90,
          textStreamIdleTimeoutSeconds: 240,
          textStreamMaxDurationSeconds: 1_200,
          textNonStreamTimeoutSeconds: 480,
          imageQuality: "medium",
          imageGenerationTimeoutSeconds: 600,
        }),
      ),
    );
    render(
      <AppShell>
        <div>课程内容</div>
      </AppShell>,
    );

    fireEvent.click(screen.getByRole("button", { name: "用户菜单" }));
    fireEvent.click(screen.getByRole("button", { name: "高级设置" }));

    await waitFor(() => expect(screen.getByRole("combobox", { name: "文本模型" })).toHaveValue("deepseek-v4-pro"));
    expect(screen.getByRole("combobox", { name: "文本提供方" })).toHaveValue("deepseek");
    expect(screen.getByRole("radio", { name: "低" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("switch", { name: "流式返回" })).toHaveAttribute("aria-checked", "false");
    expect(screen.getByRole("spinbutton", { name: "非流式请求总时限 分钟" })).toHaveValue(8);
    expect(screen.queryByText(/中转站/)).not.toBeInTheDocument();
    expect(screen.queryByText(/api\.deepseek\.com/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^图片生成/ }));
    expect(screen.getByRole("combobox", { name: "图片提供方" })).toHaveValue("easy88ai");
  });

  test("does not show default choices before saved advanced settings finish loading", async () => {
    let resolveSettings!: (response: Response) => void;
    vi.stubGlobal(
      "fetch",
      vi.fn(
        () =>
          new Promise<Response>((resolve) => {
            resolveSettings = resolve;
          }),
      ),
    );
    render(
      <AppShell>
        <div>课程内容</div>
      </AppShell>,
    );

    fireEvent.click(screen.getByRole("button", { name: "用户菜单" }));
    fireEvent.click(screen.getByRole("button", { name: "高级设置" }));

    expect(screen.getByRole("status")).toHaveTextContent("正在读取已保存的设置");
    expect(screen.queryByRole("combobox", { name: "文本模型" })).not.toBeInTheDocument();

    resolveSettings(
      Response.json({
        writingProvider: "deepseek-v4-pro",
        aiGateway: "crazyrouter",
        quickRouterEndpoint: "direct",
        imageModel: "gpt-image-2",
        imageGateway: "crazyrouter",
        imageQuickRouterEndpoint: "main",
        imageBillingMode: "per_image",
      }),
    );
    await waitFor(() => expect(screen.getByRole("combobox", { name: "文本模型" })).toHaveValue("deepseek-v4-pro"));
    expect(screen.getByRole("combobox", { name: "文本提供方" })).toHaveValue("deepseek");
  });

  test("keeps default choices hidden and offers recovery when advanced settings fail to load", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ message: "数据库暂时不可用" }, { status: 500 })),
    );
    render(
      <AppShell>
        <div>课程内容</div>
      </AppShell>,
    );

    fireEvent.click(screen.getByRole("button", { name: "用户菜单" }));
    fireEvent.click(screen.getByRole("button", { name: "高级设置" }));

    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("数据库暂时不可用"));
    expect(screen.queryByRole("radio", { name: /GPT/ })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "重新加载" })).toBeEnabled();
  });

  test("presents QuickRouter main and direct as peer select options", async () => {
    const request = vi.fn(async (_url: string, init?: RequestInit) =>
      Response.json({
        writingProvider: "gpt-5.6-sol",
        aiGateway: "quickrouter",
        quickRouterEndpoint: init?.method === "PATCH" ? "direct" : "main",
        imageModel: "gpt-image-2",
        imageGateway: "crazyrouter",
        imageQuickRouterEndpoint: "main",
        imageBillingMode: "per_image",
      }),
    );
    vi.stubGlobal("fetch", request);
    render(
      <AppShell>
        <div>课程内容</div>
      </AppShell>,
    );

    fireEvent.click(screen.getByRole("button", { name: "用户菜单" }));
    fireEvent.click(screen.getByRole("button", { name: "高级设置" }));
    const textProvider = await screen.findByRole("combobox", { name: "文本提供方" });
    await waitFor(() => expect(textProvider).toHaveValue("quickrouter-main"));
    expect(within(textProvider).getByRole("option", { name: "QuickRouter 直连" })).toBeEnabled();
    expect(screen.queryByText(/Base URL/)).not.toBeInTheDocument();
    expect(screen.queryByText(/https:\/\//)).not.toBeInTheDocument();
    fireEvent.change(textProvider, { target: { value: "quickrouter-direct" } });
    fireEvent.click(screen.getByRole("button", { name: "保存设置" }));

    await waitFor(() =>
      expect(request).toHaveBeenCalledWith(
        "/api/account/ai-gateway",
        expect.objectContaining({
          method: "PATCH",
          body: JSON.stringify({ customModels: {},
            writingProvider: "gpt-5.6-sol",
            aiGateway: "quickrouter",
            quickRouterEndpoint: "direct",
            imageModel: "gpt-image-2",
            imageGateway: "crazyrouter",
            imageQuickRouterEndpoint: "main",
            imageBillingMode: "per_image",
            textReasoningEffort: "medium",
            textMaxOutputTokens: 16500,
            textStreamingEnabled: true,
            textStreamFirstEventTimeoutSeconds: 360,
            textStreamIdleTimeoutSeconds: 360,
            textStreamMaxDurationSeconds: 1200,
            textNonStreamTimeoutSeconds: 600,
            imageQuality: "medium",
            imageGenerationTimeoutSeconds: 600,
          }),
        }),
      ),
    );
  });

  test("keeps the standard model name and maps QuickRouter billing mode separately", async () => {
    const request = vi.fn(async (_url: string, init?: RequestInit) =>
      Response.json({
        writingProvider: "gpt-5.5",
        aiGateway: "easy88ai",
        quickRouterEndpoint: "main",
        imageModel: "gpt-image-2",
        imageGateway: "quickrouter",
        imageQuickRouterEndpoint: "direct",
        imageBillingMode: init?.method === "PATCH" ? "per_image" : "metered",
      }),
    );
    vi.stubGlobal("fetch", request);
    render(
      <AppShell>
        <div>课程内容</div>
      </AppShell>,
    );

    fireEvent.click(screen.getByRole("button", { name: "用户菜单" }));
    fireEvent.click(screen.getByRole("button", { name: "高级设置" }));
    await screen.findByRole("combobox", { name: "文本模型" });
    fireEvent.click(screen.getByRole("button", { name: /^图片生成/ }));
    const imageSettings = screen.getByRole("region", { name: "图片生成" });
    expect(within(imageSettings).getByRole("heading", { name: "图片生成", level: 3 })).toHaveClass("text-lg", "font-semibold");
    expect(within(imageSettings).getByRole("heading", { name: "模型配置", level: 4 })).toHaveClass("text-sm", "font-semibold");
    expect(within(imageSettings).getByRole("heading", { name: "输出质量", level: 4 })).toHaveClass("text-sm", "font-semibold");
    expect(screen.getByTestId("image-quality-options")).toHaveClass("h-11", "border", "bg-[#F1EFF6]");
    const imageProvider = screen.getByRole("combobox", { name: "图片提供方" });
    expect(within(imageProvider).getAllByRole("option")).toHaveLength(4);
    expect(imageProvider).toHaveValue("quickrouter-direct");
    expect(within(imageProvider).getByRole("option", { name: "Crazyrouter" })).toBeEnabled();
    expect(within(imageProvider).getByRole("option", { name: "Easy88AI" })).toBeEnabled();
    const billingMode = screen.getByRole("combobox", { name: "计费方式" });
    expect(within(billingMode).getByRole("option", { name: "按量计费" })).toBeEnabled();
    expect(within(billingMode).getByRole("option", { name: "按次计费" })).toBeEnabled();
    fireEvent.change(billingMode, { target: { value: "per_image" } });
    expect(screen.getByRole("radio", { name: "极高（线路固定）" })).toHaveAttribute("aria-checked", "true");
    fireEvent.click(screen.getByRole("button", { name: "保存设置" }));

    await waitFor(() =>
      expect(request).toHaveBeenCalledWith(
        "/api/account/ai-gateway",
        expect.objectContaining({
          method: "PATCH",
          body: JSON.stringify({ customModels: {},
            writingProvider: "gpt-5.5",
            aiGateway: "easy88ai",
            quickRouterEndpoint: "main",
            imageModel: "gpt-image-2",
            imageGateway: "quickrouter",
            imageQuickRouterEndpoint: "direct",
            imageBillingMode: "per_image",
            textReasoningEffort: "medium",
            textMaxOutputTokens: 16500,
            textStreamingEnabled: true,
            textStreamFirstEventTimeoutSeconds: 360,
            textStreamIdleTimeoutSeconds: 360,
            textStreamMaxDurationSeconds: 1200,
            textNonStreamTimeoutSeconds: 600,
            imageQuality: "high",
            imageGenerationTimeoutSeconds: 600,
          }),
        }),
      ),
    );
  });

  test("clears the server cookie on logout", async () => {
    const request = vi.fn(async () => Response.json({ success: true }));
    vi.stubGlobal("fetch", request);
    render(
      <AppShell>
        <div>课程内容</div>
      </AppShell>,
    );

    fireEvent.click(screen.getByRole("button", { name: "用户菜单" }));
    fireEvent.click(screen.getByRole("button", { name: "退出登录" }));

    await waitFor(() =>
      expect(request).toHaveBeenCalledWith("/api/auth/logout", {
        method: "POST",
      }),
    );
    expect(replace).toHaveBeenCalledWith("/login");
  });
});
