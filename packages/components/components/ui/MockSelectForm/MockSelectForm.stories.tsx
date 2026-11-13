import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { MockSelectForm } from "./index";

const meta = {
  title: "UI/MockSelectForm",
  component: MockSelectForm,
  tags: ["autodocs"],
} satisfies Meta<typeof MockSelectForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const HeroCard: Story = {
  args: {
    layout: "card",
    buttonLabel: "Check Requirements",
    resultText: "Demo only: in production this shows your country-specific requirements.",
    fields: [
      { label: "I hold a passport from", placeholder: "Select country", options: "United States, Canada" },
      { label: "State of residence", placeholder: "Select state", options: "Florida, Georgia" },
      { label: "I am traveling to", placeholder: "Select country", options: "India, China" },
      { label: "I am traveling for", placeholder: "Select trip purpose", options: "Tourism, Business" },
    ],
  },
};

export const Estimator: Story = {
  args: {
    layout: "inline",
    buttonLabel: "Get Estimate",
    buttonOutlined: true,
    resultText: "Demo only: your itemized estimate appears here.",
    fields: [
      { label: "State of Residence", placeholder: "Select state", options: "Florida, Georgia" },
      { label: "Destination Country", placeholder: "Select country", options: "India, China" },
      { label: "Document Type", placeholder: "Select Document", options: "Visa, Passport" },
    ],
    addOns: [
      { label: "Rush processing" },
      { label: "Courier return" },
      { label: "Passport valid 6+ months" },
    ],
  },
};

export const PortalEmail: Story = {
  args: {
    layout: "inline",
    emailPlaceholder: "Enter your email",
    buttonLabel: "Activate Your Portal",
    buttonOutlined: true,
    footnote: "Free to set up. No minimum order volume.",
    resultText: "Demo only: no portal is created.",
  },
};

export const EmptyFields: Story = {
  args: { buttonLabel: "Go", resultText: "Done." },
};
