import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { UtilityBar } from "./index";

const meta = {
  title: "Navigation/UtilityBar",
  component: UtilityBar,
  parameters: { layout: "fullscreen" },
  tags: ["autodocs"],
} satisfies Meta<typeof UtilityBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Secure customer portal", link: { type: "url", href: "#" } },
};
