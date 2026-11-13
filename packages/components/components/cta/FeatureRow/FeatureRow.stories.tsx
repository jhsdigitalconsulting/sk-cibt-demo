import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { FeatureRow } from "./index";

const meta = {
  title: "CTA/FeatureRow",
  component: FeatureRow,
  parameters: { layout: "fullscreen" },
  tags: ["autodocs"],
} satisfies Meta<typeof FeatureRow>;

export default meta;
type Story = StoryObj<typeof meta>;

const base = {
  heading: "Visa Services",
  body: "We review your documents, book your appointment and submit to the right consulate.",
  checklist: [
    { text: "Document review before submission" },
    { text: "Consulate appointment booked for you" },
  ],
  linkLabel: "Explore visa services",
  link: { type: "url" as const, href: "#" },
  image: "https://placehold.co/800x600/0f3a47/ffffff.png",
};

export const Default: Story = { args: { ...base, badgeNumber: "1" } };
export const Reversed: Story = { args: { ...base, badgeNumber: "2", badgeColor: "navy", reverse: true } };
export const PortalNoBadge: Story = { args: { ...base, heading: "Corporate Portal", eyebrow: "For businesses", reverse: true } };
export const NoChecklist: Story = { args: { ...base, checklist: [] } };
