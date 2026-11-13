import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Footer as GlobalFooter } from "./index";

const meta = {
  title: "Navigation/GlobalFooter",
  component: GlobalFooter,
  parameters: {
    layout: "fullscreen",
  },
  argTypes: {
    theme: {
      control: "select",
      options: ["light", "dark", "accent", "gradient", "transparent-light", "transparent-dark"],
    },
  },
  tags: ["autodocs"],
} satisfies Meta<typeof GlobalFooter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

const u = (text: string) => ({ text, link: { type: "url" as const, href: "#" } });

export const MultiColumn: Story = {
  args: {
    tagline: "Fast, accurate, guaranteed visa and passport services.",
    phone: "1-800-929-2428",
    languageLabel: "United States · English",
    linkGroups: [
      { heading: "Services", links: [u("Visas"), u("Passports"), u("Document Services")] },
      { heading: "For Business", links: [u("TMCs"), u("Corporations")] },
      { heading: "Support", links: [u("Order Status"), u("Contact Us"), u("FAQs")] },
      { heading: "Company", links: [u("About CIBT"), u("Careers")] },
    ],
    clientsHeading: "Clients",
    clientsButtonLabel: "Access Your Client Portal",
    clientsCaption: "Manage travelers, invoices, and reporting.",
    legalLinks: [u("Terms"), u("Privacy"), u("Cookie Settings")],
  },
};
