"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Content } from "@builder.io/sdk-react";
import { customComponents } from "../registry";
import { registerEditor } from "../registry/register";
import { BUILDER_API_KEY } from "../lib/builder";
import { injectThemeStyles } from "../lib/theme-injection";

interface RenderBuilderContentProps {
  content: any;
  model: string;
  data?: Record<string, any>;
  locale?: string;
}

// Single client boundary for rendering Builder.io content with the Gen2 SDK.
// <Content> handles live editing/preview internally.
export default function RenderBuilderContent({
  content,
  model,
  data,
  locale,
}: RenderBuilderContentProps) {
  const router = useRouter();
  useEffect(() => {
    registerEditor();
    injectThemeStyles();
  }, []);

  // The editor's locale picker doesn't reload the iframe; it announces the
  // locale in `builder.resetState`. The server-rendered header/footer symbols
  // are fetched per locale, so mirror the picked locale into the
  // `builder.options.locale` param (which the route already honors) and let
  // Next re-render them.
  useEffect(() => {
    if (model !== "page") return;
    if (!new URLSearchParams(window.location.search).has("__builder_editing__")) return;
    const onMessage = (event: MessageEvent) => {
      if (event.data?.type !== "builder.resetState") return;
      const picked = event.data?.data?.state?.locale;
      if (typeof picked !== "string" || !picked) return;
      const url = new URL(window.location.href);
      const current = url.searchParams.get("builder.options.locale") || "Default";
      if (picked === current) return;
      url.searchParams.set("builder.options.locale", picked);
      router.replace(`${url.pathname}${url.search}`, { scroll: false });
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [model, router]);

  return (
    <Content
      content={content}
      model={model}
      apiKey={BUILDER_API_KEY}
      customComponents={customComponents}
      data={data}
      locale={locale}
      enrich
    />
  );
}
