import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { HelloWorld } from "./index";

const meta = {
  title: "UI/HelloWorld",
  component: HelloWorld,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof HelloWorld>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { name: "World" } };

export const CustomName: Story = { args: { name: "Builder.io" } };
