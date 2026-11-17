import type { RegisteredComponent } from "@builder.io/sdk-react";
import { withImage } from "../../../registry/shared";
import MockSelectForm from "./index";

export const registration: RegisteredComponent[] = [
  {
    component: MockSelectForm,
    name: "MockSelectForm",
    ...withImage(),
    inputs: [
      { name: "title", type: "string", localized: true, helperText: "Optional heading inside the form" },
      {
        name: "layout",
        type: "string",
        enum: ["card", "inline"],
        defaultValue: "card",
        helperText: "card = white floating card; inline = plain, for use on a band",
      },
      {
        name: "fields",
        type: "list",
        helperText: "Select fields. Options are a comma-separated list.",
        defaultValue: [
          { label: "I hold a passport from", placeholder: "Select country", options: "United States, Canada, United Kingdom" },
          { label: "State of residence", placeholder: "Select state", options: "Florida, Georgia, New York, Texas" },
          { label: "I am traveling to", placeholder: "Select country", options: "India, China, Brazil, Vietnam" },
          { label: "I am traveling for", placeholder: "Select trip purpose", options: "Tourism, Business, Study" },
        ],
        subFields: [
          { name: "label", type: "string", localized: true, required: true },
          { name: "placeholder", type: "string", localized: true, required: true },
          { name: "options", type: "string", localized: true, required: true, helperText: "Comma-separated" },
        ],
      },
      {
        name: "addOns",
        type: "list",
        helperText: "Optional checkboxes shown under an ADD-ONS caption",
        defaultValue: [],
        subFields: [{ name: "label", type: "string", localized: true, required: true }],
      },
      { name: "emailPlaceholder", type: "string", localized: true, helperText: "If set, shows a required email field (portal sign-up)" },
      { name: "buttonLabel", type: "string", localized: true, required: true, defaultValue: "Check Requirements" },
      { name: "buttonOutlined", type: "boolean", defaultValue: false },
      { name: "footnote", type: "string", localized: true, helperText: "Small print under the button" },
      {
        name: "resultText",
        type: "longText",
        localized: true,
        required: true,
        defaultValue: "Demo only: in production this shows your country-specific requirements.",
        helperText: "Canned message shown after the button is clicked. Nothing is submitted.",
      },
    ],
  },
];
