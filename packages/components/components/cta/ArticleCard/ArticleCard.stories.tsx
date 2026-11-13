import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ArticleCard } from "./index";

const meta = {
  title: "CTA/ArticleCard",
  component: ArticleCard,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof ArticleCard>;

export default meta;
type Story = StoryObj<typeof meta>;

const base = {
  tag: "TRAVEL GUIDE",
  title: "What to know before applying for an India e-Visa",
  excerpt: "Photo rules, passport validity and processing times, explained.",
  date: "March 4, 2026",
  image: "https://placehold.co/640x360/0f3a47/ffffff.png",
  link: { type: "url" as const, href: "#" },
};

export const Default: Story = { args: base };
export const LongTitle: Story = {
  args: { ...base, title: "An exceedingly long article title that should wrap across several lines without breaking the card layout at all" },
};
