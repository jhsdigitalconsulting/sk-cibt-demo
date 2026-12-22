import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { ColorSystem } from './ColorSystem';

const meta = {
  title: 'Design System/Color System',
  component: ColorSystem,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'The CIBTvisas color system: brand, neutral and status primitives, the semantic text / surface / border / action / feedback roles that reference them, and the WCAG 2.2 AA verified pairings. Rendered from tailwind-theme.json, so it always matches the tokens.',
      },
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof ColorSystem>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
