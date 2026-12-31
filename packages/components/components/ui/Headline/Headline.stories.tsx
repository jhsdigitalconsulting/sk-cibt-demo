import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Headline } from './index';

const meta: Meta<typeof Headline> = {
  title: 'UI/Headline',
  component: Headline,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    isHero: {
      control: 'boolean',
      description: 'Whether this headline is the main hero heading (renders as h1)',
    },
    level: {
      control: 'select',
      options: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
      description: 'HTML heading level (ignored if isHero is true)',
    },
    className: {
      control: 'text',
      description: 'Additional CSS classes to apply',
    },
    text: {
      control: 'text',
      description: 'The headline text content (supports HTML)',
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    text: 'Default Headline',
    level: 'h3',
    isHero: false,
  },
};

export const Hero: Story = {
  args: {
    text: 'Hero Headline',
    level: 'h3',
    isHero: true,
  },
};

export const AllLevels: Story = {
  render: (args) => (
    <div className="space-y-4">
      <Headline {...args} level="h1" text="H1 Headline" />
      <Headline {...args} level="h2" text="H2 Headline" />
      <Headline {...args} level="h3" text="H3 Headline" />
      <Headline {...args} level="h4" text="H4 Headline" />
      <Headline {...args} level="h5" text="H5 Headline" />
      <Headline {...args} level="h6" text="H6 Headline" />
    </div>
  ),
  args: {
    className: '',
  },
};

export const WithCustomStyling: Story = {
  args: {
    text: 'Styled Headline',
    level: 'h2',
    className: 'text-text-link font-bold text-4xl',
  },
};

export const WithHtmlContent: Story = {
  args: {
    text: 'Headline with <em>emphasis</em> and <strong>strong</strong> text',
    level: 'h2',
  },
};
