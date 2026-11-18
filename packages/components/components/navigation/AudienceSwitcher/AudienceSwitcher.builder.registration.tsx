import type { RegisteredComponent } from "@builder.io/sdk-react";
import { withImage } from "../../../registry/shared";
import AudienceSwitcher from "./index";

export const registration: RegisteredComponent[] = [
  {
    component: AudienceSwitcher,
    name: "AudienceSwitcher",
    ...withImage(),
    inputs: [
      { name: "label", type: "string", localized: true, defaultValue: "I'm browsing as:", helperText: "Text shown before the toggle." },
      { name: "businessLabel", type: "string", localized: true, defaultValue: "Business" },
      { name: "personalLabel", type: "string", localized: true, defaultValue: "Personal" },
      { name: "allLabel", type: "string", localized: true, defaultValue: "Everyone", helperText: "Clears the audience attribute (default content)." },
    ],
  },
];
