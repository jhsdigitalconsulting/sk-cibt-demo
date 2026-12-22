import type { Preview } from '@storybook/nextjs-vite'
import '../../cibtvisas/styles/globals.css'
import tailwindTheme from '../../../packages/components/tailwind-theme.json'

// Canvas backgrounds are literal values (Storybook cannot resolve CSS vars):
// surface/page, surface/raised, surface/inverse from the Color System.
const { neutral, brand } = tailwindTheme.colors

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
       color: /(background|color)$/i,
       date: /Date$/i,
      },
    },
    backgrounds: {
      options: {
        light: {
          name: 'light',
          value: neutral.white,
        },

        raised: {
          name: 'raised',
          value: neutral[50],
        },

        dark: {
          name: 'dark',
          value: brand['blue-dark'],
        }
      }
    },
  },

  initialGlobals: {
    backgrounds: {
      value: 'light'
    }
  }
};

export default preview;