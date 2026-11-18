import { register } from "@builder.io/sdk-react";

export interface InsertMenuItem {
  name: string;
}

export interface InsertMenuConfig {
  name: string;
  items: InsertMenuItem[];
}

// Define available insert menus
export const INSERT_MENUS = {
  navigation: {
    name: "Navigation",
    items: [
      { name: "Header" },
      { name: "CenterLogoHeader" },
      { name: "Footer" },
      { name: "VerticalNavigation" },
      { name: "UtilityBar" },
      { name: "AudienceSwitcher" },
      { name: "LanguageSwitcher" },
    ],
  } as InsertMenuConfig,

  ui: {
    name: "UI",
    items: [
      { name: "Accordion" },
      { name: "Alert" },
      { name: "Button" },
      { name: "DynamicLink" },
      { name: "Headline" },
      { name: "HelloWorld" },
      { name: "Text" },
      { name: "Image" },
      { name: "Box" },
      { name: "Columns" },
      { name: "ImageTestimonial" },
      { name: "Breadcrumb" },
      { name: "Stat" },
      { name: "Step" },
      { name: "MockSelectForm" },
      { name: "ComparisonTable" },
    ],
  } as InsertMenuConfig,

  cta: {
    name: "CTA",
    items: [
      { name: "ImageCTACard" },
      { name: "TileContent" },
      { name: "TileImage" },
      { name: "TileQuote" },
      { name: "TileCTA" },
      { name: "CardImageCTA" },
      { name: "FeatureRow" },
      { name: "DestinationCard" },
      { name: "ArticleCard" },
      { name: "ArticleGrid" },
    ],
  } as InsertMenuConfig,

  layout: {
    name: "Layout",
    items: [
      { name: "Core:Section" },
      { name: "Banner100" },
      { name: "Carousel" },
      { name: "Tabs" },
    ],
  } as InsertMenuConfig,

  // Note: there is intentionally no SEO insert menu. The only registered SEO
  // component (EventSchemaData) is `hideFromInsertMenu: true` and bound via
  // page state, so a visible menu would only ever list dead entries.
} as const;

export type InsertMenuKey = keyof typeof INSERT_MENUS;

// Function to register specific insert menus
export function registerInsertMenus(menuKeys: InsertMenuKey[]) {
  menuKeys.forEach(key => {
    const menu = INSERT_MENUS[key];
    register("insertMenu", menu);
  });
}

// Function to register all insert menus
export function registerAllInsertMenus() {
  Object.values(INSERT_MENUS).forEach(menu => {
    register("insertMenu", menu);
  });
}