import type { RegisteredComponent } from "@builder.io/sdk-react";
import { withImage } from "../../../registry/shared";
import ComparisonTable from "./index";

export const registration: RegisteredComponent[] = [
  {
    component: ComparisonTable,
    name: "ComparisonTable",
    ...withImage(),
    inputs: [
      { name: "otherHeading", type: "string", localized: true, required: true, defaultValue: "APPLYING DIRECT" },
      { name: "ourHeading", type: "string", localized: true, required: true, defaultValue: "CIBTVISAS" },
      {
        name: "rows",
        type: "list",
        helperText: 'Use "yes" or "no" for a tick or cross; any other text shows in amber.',
        defaultValue: [
          { label: "Document review before the consulate receives it", otherValue: "no", ourValue: "yes" },
          { label: "Consulate appointment booked for you", otherValue: "no", ourValue: "yes" },
          { label: "Submission to the correct consulate for your state", otherValue: "You figure it out", ourValue: "yes" },
          { label: "Passport returned by tracked courier", otherValue: "Pick up in person", ourValue: "yes" },
          { label: "A specialist who answers every question", otherValue: "No", ourValue: "yes" },
          { label: "One all-in price, known up front", otherValue: "Fees vary", ourValue: "yes" },
        ],
        subFields: [
          { name: "label", type: "string", localized: true, required: true },
          { name: "otherValue", type: "string", localized: true, required: true },
          { name: "ourValue", type: "string", required: true },
        ],
      },
    ],
  },
];
