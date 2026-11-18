import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { AudienceSwitcher } from "./index";

const meta = {
  title: "Navigation/AudienceSwitcher",
  component: AudienceSwitcher,
  parameters: { layout: "fullscreen" },
  tags: ["autodocs"],
} satisfies Meta<typeof AudienceSwitcher>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: {} };
