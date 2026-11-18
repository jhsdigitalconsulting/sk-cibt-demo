/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from "react";
import appState from "@builder.io/app-context";
import { Builder } from "@builder.io/react";
import { getApiKey, getLocales } from "../settings";

const LOCALIZED_VALUE_TYPE = "@builder.io/core:LocalizedValue";
const TEXT_INPUT_TYPES = ["text", "longText", "richText", "html"];

interface Ctx {
  apiKey: string;
  languageCodes: string[];
}

interface Result {
  value: Record<string, any>;
  /** Names of this object's own inputs that were translated. */
  changed: string[];
}

/** Input definitions of a registered component, if known. The editor keeps
 *  the site's custom components in `appState.builderComponents`; core ones are
 *  in `Builder.components`. */
function getInputs(componentName: string): any[] | undefined {
  const sources: any[][] = [
    (appState as any).builderComponents || [],
    (Builder as any).components || [],
  ];
  for (const list of sources) {
    const inputs = list.find((c: any) => c.name === componentName)?.inputs;
    if (inputs) return inputs;
  }
  if (componentName === "Text") {
    return [{ name: "text", type: "html", localized: true }];
  }
  console.warn("[google-translate] no input definitions for", componentName);
  return undefined;
}

const isTextInput = (input: any) =>
  !input.hideFromUI &&
  !input.enum &&
  (input.localized || TEXT_INPUT_TYPES.includes(input.type));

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

/** A plain string or LocalizedValue -> LocalizedValue with every locale filled. */
async function translateText(ctx: Ctx, value: any): Promise<any | undefined> {
  const result: Record<string, string> =
    typeof value === "string"
      ? { "@type": LOCALIZED_VALUE_TYPE, Default: value }
      : value && typeof value === "object"
        ? Object.assign({}, value)
        : {};
  if (!result.Default || !String(result.Default).trim()) return undefined;
  await Promise.all(
    ctx.languageCodes.map(async (code) => {
      result[code] = await translate(ctx.apiKey, result.Default, code);
    })
  );
  return result;
}

/** Walks any value looking for `{ blocks: [...] }` trees (unknown components). */
async function translateUnknown(ctx: Ctx, value: any): Promise<any> {
  if (Array.isArray(value)) {
    return Promise.all(value.map((v) => translateUnknown(ctx, v)));
  }
  if (value && typeof value === "object" && !value["@type"]) {
    const out: Record<string, any> = {};
    for (const key of Object.keys(value)) {
      out[key] =
        key === "blocks" && Array.isArray(value[key])
          ? await translateBlocks(ctx, value[key])
          : await translateUnknown(ctx, value[key]);
    }
    return out;
  }
  return value;
}

/** Translates one object against its input definitions, recursing into
 *  lists, objects and nested block trees. */
async function translateObject(
  ctx: Ctx,
  inputs: any[],
  obj: Record<string, any>
): Promise<Result> {
  const value: Record<string, any> = { ...obj };
  const changed: string[] = [];

  for (const input of inputs) {
    const v = value[input.name];
    if (v === undefined || v === null) continue;

    if (isTextInput(input)) {
      const translated = await translateText(ctx, v);
      if (translated) {
        value[input.name] = translated;
        changed.push(input.name);
      }
    } else if (input.type === "list" && Array.isArray(v)) {
      const subs: any[] = input.subFields || [];
      const items = await Promise.all(
        v.map(async (item) =>
          item && typeof item === "object"
            ? (await translateObject(ctx, subs, item)).value
            : item
        )
      );
      value[input.name] = items;
      changed.push(input.name);
    } else if (input.type === "object" && typeof v === "object") {
      value[input.name] = (
        await translateObject(ctx, input.subFields || [], v)
      ).value;
      changed.push(input.name);
    } else if (input.type === "uiBlocks" || input.type === "blocks") {
      const list = Array.isArray(v) ? v : v?.blocks;
      if (Array.isArray(list)) {
        const blocks = await translateBlocks(ctx, list);
        value[input.name] = Array.isArray(v) ? blocks : { ...v, blocks };
        changed.push(input.name);
      }
    } else if (v && typeof v === "object") {
      value[input.name] = await translateUnknown(ctx, v);
    }
  }
  return { value, changed };
}

/** Plain-JSON block trees nested inside component options. */
async function translateBlocks(ctx: Ctx, blocks: any[]): Promise<any[]> {
  return Promise.all(
    blocks.map(async (block) => {
      const out = { ...block };
      const component = block?.component;
      if (component) {
        const options = component.options || {};
        const inputs = getInputs(component.name);
        let value: Record<string, any>;
        let texts: string[] = [];
        if (inputs) {
          const res = await translateObject(ctx, inputs, options);
          value = res.value;
          texts = res.changed.filter((n) =>
            isTextInput(inputs.find((i) => i.name === n))
          );
        } else {
          value = await translateUnknown(ctx, options);
        }
        out.component = { ...component, options: value };
        if (texts.length) out.meta = withLocalizedMeta(block.meta, texts);
      }
      if (Array.isArray(block?.children)) {
        out.children = await translateBlocks(ctx, block.children);
      }
      return out;
    })
  );
}

function withLocalizedMeta(meta: any, names: string[]) {
  const m = meta || {};
  const transformed: Record<string, string> = {};
  names.forEach((n) => (transformed[`transformed.${n}`] = "localized"));
  return {
    ...m,
    localizedTextInputs: Array.from(
      new Set([...(m.localizedTextInputs || []), ...names])
    ),
    ...transformed,
  };
}

export function getModelDefinition(
  modelName: string | undefined
): any | undefined {
  const models: any[] = (appState as any).models?.result || [];
  return models.find((m) => m.name === modelName);
}

/** Translates the fields of a data-model entry (e.g. a navigation menu).
 *  Works on the editor's MobX model (data is a Map) and on the plain entries
 *  the content list hands to `content.action`. Returns the changed field names. */
export async function translateDataEntry(
  ctx: Ctx,
  entry: any,
  modelDef: any
): Promise<string[]> {
  const raw = entry.data;
  const data: Record<string, any> =
    raw?.toJSON?.() ??
    (raw instanceof Map ? Object.fromEntries(raw) : { ...(raw || {}) });
  const fields: any[] = (modelDef.fields || []).map((f: any) => ({ ...f }));
  const res = await translateObject(ctx, fields, data);
  console.debug("[google-translate] translated data entry", res.changed);
  if (typeof raw?.set === "function") {
    for (const name of res.changed) await raw.set(name, res.value[name]);
  } else {
    entry.data = { ...data, ...res.value };
  }
  return res.changed;
}

/** `content.action` handler: translate a data entry from the content list. */
export async function translateContentEntry(content: any): Promise<void> {
  const state = appState as any;
  const apiKey = getApiKey();
  if (!apiKey) {
    await state.dialogs.alert(
      "No Google Translation API key found. Add it in the Google Translate plugin settings and reload the editor.",
      "Google Translate"
    );
    return;
  }
  const modelDef = getModelDefinition(content.modelName);
  if (!modelDef) {
    await state.dialogs.alert(
      `Model "${content.modelName}" was not found.`,
      "Google Translate"
    );
    return;
  }
  try {
    state.globalState.showGlobalBlockingLoading("Translating...");
    const changed = await translateDataEntry(
      { apiKey, languageCodes: getLocales() },
      content,
      modelDef
    );
    await state.content.update(content);
    state.snackBar?.show(
      changed.length
        ? `Translated: ${changed.join(", ")}. Review and publish the entry.`
        : "Nothing to translate.",
      4000
    );
  } catch (e: any) {
    console.error(e);
    await state.dialogs.alert(e?.message || "Translation failed", "Google Translate");
  } finally {
    state.globalState.hideGlobalBlockingLoading();
  }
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

      const ctx: Ctx = {
        apiKey,
        languageCodes:
          localesToTranslate === "all" ? locales : [localesToTranslate],
      };

      // Data models (navigation, site context, ...) have fields, not blocks.
      const modelDef = getModelDefinition(editingContentModel?.modelName);
      if (modelDef && modelDef.kind === "data") {
        await translateDataEntry(ctx, editingContentModel, modelDef);
        return;
      }

      const blocks: any[] =
        blocksToTranslate === "all"
          ? editingContentModel.allBlocks
          : [
              editingContentModel.allBlocks.find(
                (block: any) => block.id === _selectedElements.toJSON()[0]?.id
              ),
            ];

      await Promise.all(
        blocks.filter(Boolean).map(async (block: any) => {
          // Layout blocks (divs, etc.) have no component.
          const component = block?.component;
          if (!component) return;

          const optionsJSON = component.options?.toJSON?.() || {};
          const inputs = getInputs(component.name);
          const res: Result = inputs
            ? await translateObject(ctx, inputs, optionsJSON)
            : { value: await translateUnknown(ctx, optionsJSON), changed: [] };

          const names = inputs
            ? res.changed
            : Object.keys(res.value).filter(
                (n) => JSON.stringify(res.value[n]) !== JSON.stringify(optionsJSON[n])
              );
          if (!names.length) {
            console.debug("[google-translate] skipped", component.name);
            return;
          }
          for (const n of names) await component.options.set(n, res.value[n]);
          console.debug("[google-translate] translated", component.name, names);

          const texts = inputs
            ? names.filter((n) => isTextInput(inputs.find((i) => i.name === n)))
            : [];
          if (texts.length) {
            const meta = block.meta.toJSON();
            await block.set("meta", {
              ...withLocalizedMeta(meta, texts),
              bindingActions: {
                ...(meta.bindingActions || {}),
                component: {
                  options: Object.fromEntries(texts.map((n) => [n, []])),
                },
              },
              eventActions: { "": [] },
            });
          }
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
