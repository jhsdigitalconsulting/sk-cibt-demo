import { Builder } from "@builder.io/react";
import "./style.css";

import TranslateTab from "./components/TranslateTab";
import { PLUGIN_ID } from "./settings";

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
