/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from "react";
import appState from "@builder.io/app-context";
import { Builder } from "@builder.io/react";
import { getApiKey, getLocales } from "../settings";

const LOCALIZED_VALUE_TYPE = "@builder.io/core:LocalizedValue";
const TEXT_INPUT_TYPES = ["text", "longText", "richText", "html"];

/**
 * Names of the options on a block that hold translatable text, based on the
 * registered component's input definitions. If the definition can't be found,
 * falls back to the `text` option (the core Text component).
 */
function getTranslatableInputs(
  componentName: string,
  options: Record<string, any>
): string[] {
  const registered: any[] = (Builder as any).components || [];
  const inputs: any[] | undefined = registered.find(
    (c) => c.name === componentName
  )?.inputs;

  if (!inputs) {
    return componentName === "Text" ? ["text"] : [];
  }
  return inputs
    .filter(
      (input) =>
        !input.hideFromUI &&
        !input.enum &&
        (input.localized || TEXT_INPUT_TYPES.includes(input.type))
    )
    .map((input) => input.name)
    .filter((name) => {
      const v = options[name];
      return (
        (typeof v === "string" && v.trim() !== "") ||
        (v && typeof v === "object" && v.Default)
      );
    });
}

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
          // Layout blocks (divs, etc.) have no component.
          const component = block?.component;
          if (!component) return;

          const optionsJSON = component.options?.toJSON?.() || {};
          const names = getTranslatableInputs(component.name, optionsJSON);
          if (!names.length) {
            console.debug("[google-translate] skipped", component.name);
            return;
          }

          const translated: string[] = [];
          for (const inputName of names) {
            const value = optionsJSON[inputName];
            const result: Record<string, string> =
              typeof value === "string"
                ? { "@type": LOCALIZED_VALUE_TYPE, Default: value }
                : Object.assign({}, value);
            if (!result.Default) continue;

            await Promise.all(
              languageCodes.map(async (languageCode: string) => {
                result[languageCode] = await translate(
                  apiKey,
                  result.Default,
                  languageCode
                );
              })
            );

            await component.options.set(inputName, result);
            translated.push(inputName);
          }
          if (!translated.length) return;
          console.debug("[google-translate] translated", component.name, translated);

          const meta = block.meta.toJSON();
          const localizedTextInputs = Array.from(
            new Set([...(meta.localizedTextInputs || []), ...translated])
          );
          const transformed: Record<string, string> = {};
          translated.forEach((n) => (transformed[`transformed.${n}`] = "localized"));
          await block.set("meta", {
            ...meta,
            bindingActions: {
              ...(meta.bindingActions || {}),
              component: {
                options: Object.fromEntries(translated.map((n) => [n, []])),
              },
            },
            eventActions: { "": [] },
            localizedTextInputs,
            ...transformed,
          });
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
