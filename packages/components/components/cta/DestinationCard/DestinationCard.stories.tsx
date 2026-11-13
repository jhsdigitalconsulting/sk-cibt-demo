import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { DestinationCard } from "./index";

const meta = {
  title: "CTA/DestinationCard",
  component: DestinationCard,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof DestinationCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    country: "India",
    fromPrice: "$242",
    image: "https://placehold.co/600x450/0f3a47/ffffff.png",
    pillLeft: "Tourist e-Visa",
    pillRight: "4-6 days",
    link: { type: "url", href: "#" },
  },
};
