import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

interface IndexEntry {
  id: string;
  title: string;
  type: 'story' | 'docs';
}

const index = JSON.parse(
  readFileSync(resolve(__dirname, '../storybook-static/index.json'), 'utf8'),
) as { entries: Record<string, IndexEntry> };
const stories = Object.values(index.entries).filter((entry) => entry.type === 'story');

/** The first story of each component: its playground or default state. */
const firstPerTitle = new Map<string, IndexEntry>();
for (const story of stories) {
  if (story.title !== 'Showcase' && !firstPerTitle.has(story.title)) {
    firstPerTitle.set(story.title, story);
  }
}
const showcases = stories.filter((story) => story.title === 'Showcase');

// Components that mark today (the calendar) would change their screenshot every day.
test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-11-12T12:00:00'));
});

/** Stories whose play function opens an overlay, so open panels are covered too. */
const OPEN_OVERLAYS = [
  'components-select--open',
  'components-menu--open',
  'components-date-picker--open',
];
for (const id of OPEN_OVERLAYS) {
  const story = stories.find((entry) => entry.id === id);
  if (story) firstPerTitle.set(`${story.title} (open)`, story);
}

/** Waits until the story rendered, fonts loaded and its play function had time to finish. */
async function settle(page: Page): Promise<void> {
  await page.waitForFunction(
    () => (document.querySelector('#storybook-root')?.childElementCount ?? 0) > 0,
  );
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(800);
}

// Every component in the light Enterprise theme and in the dark-first Fintech theme.
for (const [theme, mode] of [
  ['enterprise', 'light'],
  ['fintech', 'dark'],
] as const) {
  test.describe(`${theme} ${mode}`, () => {
    for (const story of firstPerTitle.values()) {
      test(story.id, async ({ page }) => {
        await page.setViewportSize({ width: 1024, height: 768 });
        await page.goto(
          `/iframe.html?id=${story.id}&viewMode=story&globals=theme:${theme};mode:${mode}`,
        );
        await settle(page);
        await expect(page).toHaveScreenshot(`${theme}-${mode}/${story.id}.png`);
      });
    }
  });
}

// Every component right to left and in forced colors (Windows High Contrast), on Enterprise light.
test.describe('rtl', () => {
  for (const story of firstPerTitle.values()) {
    test(story.id, async ({ page }) => {
      await page.setViewportSize({ width: 1024, height: 768 });
      await page.goto(
        `/iframe.html?id=${story.id}&viewMode=story&globals=theme:enterprise;mode:light;dir:rtl`,
      );
      await settle(page);
      await expect(page).toHaveScreenshot(`rtl/${story.id}.png`);
    });
  }
});

test.describe('forced colors', () => {
  test.use({ forcedColors: 'active' });
  for (const story of firstPerTitle.values()) {
    test(story.id, async ({ page }) => {
      await page.setViewportSize({ width: 1024, height: 768 });
      await page.goto(
        `/iframe.html?id=${story.id}&viewMode=story&globals=theme:enterprise;mode:light`,
      );
      await settle(page);
      await expect(page).toHaveScreenshot(`forced-colors/${story.id}.png`);
    });
  }
});

/**
 * Interaction states a static story never shows: open overlays, keyboard focus and errors. Each
 * action runs after the story's own play function has finished.
 */
const STATES: { name: string; story: string; act: (page: Page) => Promise<void> }[] = [
  {
    name: 'button-focus',
    story: 'components-button--variants',
    act: (p) => p.keyboard.press('Tab'),
  },
  {
    name: 'checkbox-focus',
    story: 'components-checkbox--states',
    act: (p) => p.keyboard.press('Tab'),
  },
  {
    name: 'form-field-focus',
    story: 'components-form-field--states',
    act: (p) => p.keyboard.press('Tab'),
  },
  { name: 'form-field-error', story: 'components-form-field--with-error', act: async () => {} },
  {
    name: 'tooltip-shown',
    story: 'components-tooltip--on-focus',
    // Keyboard focus shows the tooltip at once; a real Tab sets the keyboard focus origin.
    act: async (p) => {
      await p.mouse.click(1000, 700);
      await p.keyboard.press('Tab');
    },
  },
  {
    name: 'autocomplete-open',
    story: 'components-autocomplete--default',
    act: async (p) => {
      const input = p.getByRole('combobox');
      await input.fill('');
      await input.pressSequentially('va');
    },
  },
  // A nested component styled by its parent: the spinner takes the button's label color.
  { name: 'button-loading', story: 'components-button--loading', act: async () => {} },
  {
    name: 'dialog-open',
    story: 'components-dialog--confirmation',
    act: (p) => p.getByRole('button', { name: 'Delete invoice…' }).click(),
  },
  {
    name: 'drawer-open',
    story: 'components-dialog--drawer',
    act: async (p) => {
      // The play function's synthetic Escape may or may not have closed it: open it if needed.
      const drawer = p.getByRole('dialog', { name: 'Edit customer' });
      if (!(await drawer.isVisible()))
        await p.getByRole('button', { name: 'Edit customer…' }).click();
      await drawer.waitFor();
    },
  },
  {
    name: 'toast-shown',
    story: 'components-toast--default',
    act: (p) => p.getByRole('button', { name: 'Send invoice' }).click(),
  },
];

test.describe('states', () => {
  for (const state of STATES) {
    test(state.name, async ({ page }) => {
      await page.setViewportSize({ width: 1024, height: 768 });
      await page.goto(
        `/iframe.html?id=${state.story}&viewMode=story&globals=theme:enterprise;mode:light`,
      );
      await settle(page);
      await state.act(page);
      await page.waitForTimeout(500);
      await expect(page).toHaveScreenshot(`states/${state.name}.png`);
    });
  }
});

// MDX documentation pages: they render Markdown (tables need remark-gfm), not components.
const DOC_PAGES = ['introduction--docs', 'foundations-theming--docs', 'guides-accessibility--docs'];
test.describe('docs', () => {
  for (const id of DOC_PAGES) {
    test(id, async ({ page }) => {
      await page.setViewportSize({ width: 1100, height: 900 });
      await page.goto(`/iframe.html?id=${id}&viewMode=docs&globals=theme:enterprise;mode:light`);
      await page.waitForSelector('#storybook-docs table');
      await page.evaluate(() => document.fonts.ready);
      // MDX blocks render progressively: a full-page shot taken too early is cut short.
      await page.waitForFunction(
        () => {
          const w = window as Window & { __lastHeight?: number; __stableSince?: number };
          const height = document.documentElement.scrollHeight;
          if (height !== w.__lastHeight) {
            w.__lastHeight = height;
            w.__stableSince = performance.now();
          }
          return performance.now() - (w.__stableSince ?? 0) > 500;
        },
        undefined,
        { polling: 100 },
      );
      await page.waitForTimeout(500);
      await expect(page).toHaveScreenshot(`docs/${id}.png`, { fullPage: true });
    });
  }
});

// Whole screens: each showcase pins its theme; check both modes.
for (const mode of ['light', 'dark'] as const) {
  test.describe(`showcase ${mode}`, () => {
    for (const story of showcases) {
      test(story.id, async ({ page }) => {
        await page.setViewportSize({ width: 1280, height: 900 });
        await page.goto(`/iframe.html?id=${story.id}&viewMode=story&globals=mode:${mode}`);
        await settle(page);
        await expect(page).toHaveScreenshot(`showcase-${mode}/${story.id}.png`, { fullPage: true });
      });
    }
  });
}
