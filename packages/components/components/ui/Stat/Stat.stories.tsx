import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Stat } from "./index";

const meta = {
  title: "UI/Stat",
  component: Stat,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof Stat>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { value: "10M+", label: "Applications processed" },
};
