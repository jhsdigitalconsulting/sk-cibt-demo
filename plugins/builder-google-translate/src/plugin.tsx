/* eslint-disable @typescript-eslint/no-explicit-any */
import { Builder } from "@builder.io/react";
import "./style.css";

import TranslateTab, { translateContentEntry } from "./components/TranslateTab";
import { PLUGIN_ID } from "./settings";

// Data models (navigation, ...) have no visual editor, so no Translate tab.
// Offer the same translation from the entry's three-dot menu in the list.
Builder.register("content.action", {
  label: "Translate with Google",
  showIf: (_content: any, model: any) => model?.kind === "data",
  onClick: translateContentEntry,
});

Builder.register("editor.editTab", {
  icon: "https://i.imgur.com/pN9hHSn.png",
  name: "Translate",
  component: TranslateTab,
});

Builder.register("plugin", {
  id: PLUGIN_ID,
  name: "Google Translate",
  settings: [
    {
      name: "apiKey",
      type: "text",
      friendlyName: "Google Translation API Key",
      required: true,
    },
  ],
  ctaText: "Save Changes",
});
