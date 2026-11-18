import type { RegisteredComponent } from "@builder.io/sdk-react";
import { withImage } from "../../../registry/shared";
import LanguageSwitcher from "./index";

export const registration: RegisteredComponent[] = [
  {
    component: LanguageSwitcher,
    name: "LanguageSwitcher",
    ...withImage(),
    inputs: [
      { name: "label", type: "string", localized: true, defaultValue: "Language", helperText: "Label shown next to the language dropdown. The options are the locales enabled in the Builder space." },
    ],
  },
];
