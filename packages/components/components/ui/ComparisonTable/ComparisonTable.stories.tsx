import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ComparisonTable } from "./index";

const meta = {
  title: "UI/ComparisonTable",
  component: ComparisonTable,
  tags: ["autodocs"],
} satisfies Meta<typeof ComparisonTable>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    otherHeading: "APPLYING DIRECT",
    ourHeading: "CIBTVISAS",
    rows: [
      { label: "Document review before the consulate receives it", otherValue: "no", ourValue: "yes" },
      { label: "Submission to the correct consulate for your state", otherValue: "You figure it out", ourValue: "yes" },
      { label: "One all-in price, known up front", otherValue: "Fees vary", ourValue: "yes" },
    ],
  },
};

export const NoRows: Story = {
  args: { otherHeading: "APPLYING DIRECT", ourHeading: "CIBTVISAS", rows: [] },
};
