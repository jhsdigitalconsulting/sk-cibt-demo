import type { RegisteredComponent } from "@builder.io/sdk-react";
import {
  themeableInputs,
  opacityInputs,
  alignableInputs,
  heroicInputs,
  commonInputs,
  withImage,
} from "../../../registry/shared";
import TileContent from "./index";

export const registration: RegisteredComponent[] = [
  {
    component: TileContent,
    name: "TileContent",
    friendlyName: "Tile Content",
    ...withImage(),
    canHaveChildren: true,
    shouldReceiveBuilderProps: {
      builderBlock: true,
      builderContext: true,
    },
    childRequirements: {
      message: "You can only add Button components as children",
      query: {
        "component.name": { $in: ["Button"] },
      },
    },
    inputs: [
      ...themeableInputs,
      ...opacityInputs,
      ...alignableInputs,
      {
        name: "eyebrow",
        type: "string",
        localized: true,
        defaultValue: "[Eyebrow]",
        helperText: "Optional eyebrow text displayed above the headline in uppercase",
      },
      ...heroicInputs,
      {
        name: "body",
        type: "uiBlocks",
        hideFromUI: true,
        helperText: "Description copy. Click the text on the canvas to edit it inline.",
        defaultValue: {
          blocks: [
            {
              "@type": "@builder.io/sdk:Element",
              component: {
                name: "Text",
                options: {
                  text: "Add your content description here. This supports rich text formatting.",
                },
              },
              responsiveStyles: {
                large: { textAlign: "inherit", lineHeight: "inherit" },
              },
            },
          ],
        },
      },
      {
        name: "content",
        type: "richText",
        localized: true,
        required: false,
        advanced: true,
        helperText:
          "Legacy description from before inline editing. Prefer editing the text directly on the canvas; clear this once migrated.",
      },
      ...commonInputs,
    ],
    defaultStyles: {
      marginBottom: "20px",
    },
  },
];
