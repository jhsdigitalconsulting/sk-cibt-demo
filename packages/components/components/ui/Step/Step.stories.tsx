import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Step } from "./index";

const meta = {
  title: "UI/Step",
  component: Step,
  tags: ["autodocs"],
} satisfies Meta<typeof Step>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    number: 1,
    title: "Tell us where you're traveling",
    body: "Enter your destination and passport country. We show exactly what you need, what it costs, and how long it takes.",
  },
};

export const Last: Story = {
  args: { ...Default.args, number: 5, title: "Passport returned", isLast: true },
};
