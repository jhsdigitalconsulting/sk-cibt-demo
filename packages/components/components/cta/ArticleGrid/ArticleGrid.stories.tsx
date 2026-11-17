import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ArticleGrid } from "./index";

const meta = {
  title: "CTA/ArticleGrid",
  component: ArticleGrid,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
} satisfies Meta<typeof ArticleGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

const pick = (id: string, title: string) => ({
  article: {
    "@type": "@builder.io/core:Reference",
    id,
    model: "article",
    value: {
      id,
      data: {
        handle: id,
        title,
        subtitle: "Destination Guide",
        excerpt: "A short summary of the article.",
        image: "https://placehold.co/640x360/0f3a47/ffffff.png",
        publishDate: "2026-10-28T00:00:00.000Z",
      },
    },
  },
});

export const PickedArticles: Story = {
  args: {
    columns: "3",
    articles: [
      pick("one", "Traveling to Saudi Arabia: visa options for 2026"),
      pick("two", "What to know before applying for an India e-Visa"),
      pick("three", "Passport renewal timelines, explained"),
    ],
  },
};
