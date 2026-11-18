import type { RegisteredComponent } from "@builder.io/sdk-react";
import { withImage } from "../../../registry/shared";
import Stat from "./index";

export const registration: RegisteredComponent[] = [
  {
    component: Stat,
    name: "Stat",
    ...withImage(),
    inputs: [
      { name: "value", type: "string", required: true, defaultValue: "10M+", helperText: "The headline number, e.g. 10M+" },
      { name: "label", type: "string", localized: true, required: true, defaultValue: "Applications processed", helperText: "Short caption under the number" },
    ],
  },
];
