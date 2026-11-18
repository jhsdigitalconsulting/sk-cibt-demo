import type { RegisteredComponent } from "@builder.io/sdk-react";
import { withImage } from "../../../registry/shared";
import HelloWorld from "./index";

export const registration: RegisteredComponent[] = [
  {
    component: HelloWorld,
    name: "HelloWorld",
    ...withImage(),
    inputs: [
      { name: "name", type: "string", localized: true, defaultValue: "World", helperText: "Who to greet" },
    ],
  },
];
