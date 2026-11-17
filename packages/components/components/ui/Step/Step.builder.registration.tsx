import type { RegisteredComponent } from "@builder.io/sdk-react";
import { withImage } from "../../../registry/shared";
import Step from "./index";

export const registration: RegisteredComponent[] = [
  {
    component: Step,
    name: "Step",
    ...withImage(),
    inputs: [
      { name: "number", type: "number", required: true, defaultValue: 1, helperText: "Step number shown in the square" },
      { name: "title", type: "string", localized: true, required: true, defaultValue: "Tell us where you're traveling" },
      { name: "body", type: "longText", localized: true, required: true, defaultValue: "Enter your destination and passport country. We show exactly what you need." },
      { name: "isLast", type: "boolean", defaultValue: false, helperText: "Hides the connector line below the number" },
    ],
  },
];
