import { TestBed } from '@angular/core/testing';
import { userEvent } from 'vitest/browser';
import { loadTesseraStyles } from '../../test-utils/styles';
import { TesDocsThemeBuilder } from './theme-builder';

async function render() {
  const fixture = TestBed.createComponent(TesDocsThemeBuilder);
  await fixture.whenStable();
  return { fixture, builder: fixture.componentInstance, el: fixture.nativeElement as HTMLElement };
}

const previews = (el: HTMLElement) => [...el.querySelectorAll<HTMLElement>('.preview')];

beforeAll(loadTesseraStyles);

describe('TesDocsThemeBuilder', () => {
  it('applies the brand to a light and a dark preview of the base theme', async () => {
    const { el } = await render();
    const [light, dark] = previews(el);
    expect(light?.dataset['tesMode']).toBe('light');
    expect(dark?.dataset['tesMode']).toBe('dark');
    expect(light?.dataset['tesTheme']).toBe('enterprise');
    expect(light?.style.getPropertyValue('--tes-color-primary')).toContain('290');
  });

  it('measures contrast on the rendered previews', async () => {
    const { builder, fixture, el } = await render();
    expect(builder.failures()).toEqual([]);
    // Vivid cyan is gamut-mapped to a lighter color: primary text drops below 4.5:1 in light mode.
    builder.options.update((o) => ({ ...o, hue: 180, chroma: 'vivid' }));
    await fixture.whenStable();
    expect(builder.failures()).toContainEqual(
      expect.objectContaining({ mode: 'light', pair: 'primary on bg', min: 4.5 }),
    );
    expect(el.querySelector('ul')?.textContent).toContain('primary on bg');
    // Enhanced contrast moves primary one step darker, which fixes it.
    builder.options.update((o) => ({ ...o, contrast: 'enhanced' }));
    await fixture.whenStable();
    expect(builder.failures()).toEqual([]);
  });

  it('updates the export from the controls', async () => {
    const { el, fixture } = await render();
    const round = [...el.querySelectorAll('label')].find((l) => l.textContent.trim() === 'Round')!;
    await userEvent.click(round);
    const name = el.querySelector<HTMLInputElement>('input[tes-input]')!;
    await userEvent.clear(name);
    await userEvent.type(name, 'Acme Bank');
    const hue = el.querySelector<HTMLInputElement>('input[type=range]')!;
    hue.value = '120';
    hue.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    const code = el.querySelector('pre')!.textContent;
    expect(code).toContain('/* acme-bank:');
    expect(code).toContain('120)');
    expect(code).toContain('--tes-radius-md: 0.875rem');
  });

  it('copies the selected format', async () => {
    const { el, fixture } = await render();
    const write = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
    const copy = [...el.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Copy')!;
    copy.click();
    await vi.waitFor(() => {
      expect(write).toHaveBeenCalledWith(expect.stringContaining('@layer tessera.themes'));
    });
    await fixture.whenStable();
    expect(el.querySelector('[role=status]')?.textContent).toContain('CSS copied');
  });
});
