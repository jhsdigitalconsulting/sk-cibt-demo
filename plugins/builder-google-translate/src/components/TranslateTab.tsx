/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from "react";
import appState from "@builder.io/app-context";
import { getApiKey, getLocales } from "../settings";

const LOCALIZED_VALUE_TYPE = "@builder.io/core:LocalizedValue";

async function translate(
  apiKey: string,
  q: string,
  target: string
): Promise<string> {
  const response = await fetch(
    `https://translation.googleapis.com/language/translate/v2?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ q, target }),
    }
  );
  const result = await response.json();
  if (!response.ok || result.error) {
    throw new Error(
      result?.error?.message || `Translation request failed (${response.status})`
    );
  }
  return result.data.translations[0].translatedText;
}

export default function TranslateTab() {
  const {
    globalState,
    designerState: { _selectedElements, editingContentModel },
  } = appState as any;

  const locales = getLocales();
  const apiKey = getApiKey();

  const [blocksToTranslate, setBlocksToTranslate] = useState("all");
  const [localesToTranslate, setLocalesToTranslate] = useState("all");
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    setError("");
    try {
      globalState.showGlobalBlockingLoadingIndicator = true;

      const blocks: any[] =
        blocksToTranslate === "all"
          ? editingContentModel.allBlocks
          : [
              editingContentModel.allBlocks.find(
                (block: any) => block.id === _selectedElements.toJSON()[0]?.id
              ),
            ];

      const languageCodes =
        localesToTranslate === "all" ? locales : [localesToTranslate];

      await Promise.all(
        blocks.filter(Boolean).map(async (block: any) => {
          const {
            component: { name, options },
          } = block;
          if (name !== "Text") return;

          const { text } = options.toJSON();
          const result: Record<string, string> =
            typeof text === "string"
              ? { "@type": LOCALIZED_VALUE_TYPE, Default: text }
              : Object.assign({}, text);

          await Promise.all(
            languageCodes.map(async (languageCode: string) => {
              result[languageCode] = await translate(
                apiKey,
                result.Default,
                languageCode
              );
            })
          );

          await block.set("meta", {
            ...block.meta.toJSON(),
            bindingActions: { component: { options: { text: [] } } },
            eventActions: { "": [] },
            localizedTextInputs: ["text"],
            "transformed.text": "localized",
          });

          await options.set("text", result);
        })
      );
    } catch (e: any) {
      console.error(e);
      setError(e?.message || "Translation failed");
    } finally {
      globalState.showGlobalBlockingLoadingIndicator = false;
    }
  };

  if (!apiKey) {
    return (
      <div id="builder-io-plugin-google-translate">
        <p>
          No Google Translation API key found. Add it in the Google Translate
          plugin settings and reload the editor.
        </p>
      </div>
    );
  }

  return (
    <div id="builder-io-plugin-google-translate">
      <p>
        I want to translate&nbsp;
        <select onChange={(e) => setBlocksToTranslate(e.target.value)}>
          <option value="all">all text blocks</option>
          <option value="">this text block</option>
        </select>
        &nbsp;to&nbsp;
        <select onChange={(e) => setLocalesToTranslate(e.target.value)}>
          <option value="all">all locales</option>
          {locales.map((language) => (
            <option key={language} value={language}>
              {language}
            </option>
          ))}
        </select>
        .
      </p>
      <button onClick={handleSubmit}>Submit</button>
      {error && <p className="error">{error}</p>}
    </div>
  );
}
