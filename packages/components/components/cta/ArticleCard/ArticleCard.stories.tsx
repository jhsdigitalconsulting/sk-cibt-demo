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

export const FromArticleReference: Story = {
  args: {
    article: {
      "@type": "@builder.io/core:Reference",
      id: "0d3953e38d8a4a57891f297520d5d58e",
      model: "article",
      value: {
        id: "0d3953e38d8a4a57891f297520d5d58e",
        data: {
          handle: "india-evisa-30-day-multiple-entry",
          title: "India eVisa now accepts 30-day multiple-entry applications",
          subtitle: "Visa Update",
          excerpt: "What changed for US travelers, the new fee schedule and how long approvals are taking.",
          image: "https://placehold.co/640x360/0f3a47/ffffff.png",
          publishDate: "2026-11-12T00:00:00.000Z",
        },
      },
    },
  },
};

export const ReferenceWithOverrides: Story = {
  args: { ...FromArticleReference.args, tag: "Featured", title: "Overridden title" },
};
