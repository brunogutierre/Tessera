import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Accordion, AccordionItem } from './accordion.js';

const meta = {
  title: 'Components/Accordion',
  // Unique across the composed Storybooks: the Angular story of the same title has the plain id.
  id: 'react-components-accordion',
  component: Accordion,
  subcomponents: { AccordionItem },
  render: () => (
    <Accordion style={{ maxInlineSize: '36rem' }}>
      <AccordionItem heading="How are fees calculated?" defaultExpanded>
        A flat 0.25% per settled transfer, billed monthly. There are no fees for failed transfers.
      </AccordionItem>
      <AccordionItem heading="When do transfers settle?">
        Domestic transfers settle the same business day; international ones in one to three days.
      </AccordionItem>
      <AccordionItem heading="Can I cancel a scheduled transfer?">
        Yes, until 17:00 UTC on the business day before it settles.
      </AccordionItem>
      <AccordionItem heading="Dedicated account manager" disabled>
        Available on the Enterprise plan.
      </AccordionItem>
    </Accordion>
  ),
  parameters: {
    docs: {
      description: {
        component:
          'Headings (level 3 by default) with buttons; Enter and Space toggle, arrows, Home and End move. ' +
          'Opening one closes the others unless `multiple`. Content is rendered only while expanded.',
      },
    },
  },
} satisfies Meta<typeof Accordion>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const second = canvas.getByRole('button', { name: 'When do transfers settle?' });
    await userEvent.click(second);
    await expect(second).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getByRole('button', { name: 'How are fees calculated?' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  },
};

export const Multiple: Story = {
  render: () => (
    <Accordion multiple style={{ maxInlineSize: '36rem' }}>
      <AccordionItem heading="Allergies" defaultExpanded>
        Penicillin.
      </AccordionItem>
      <AccordionItem heading="Medications" defaultExpanded>
        Lisinopril 10 mg daily.
      </AccordionItem>
      <AccordionItem heading="Family history">Type 2 diabetes (father).</AccordionItem>
    </Accordion>
  ),
};

/** React only: the keyboard map (the Angular one is covered by its unit tests). */
export const Keyboard: Story = {
  play: async ({ canvas, userEvent }) => {
    const first = canvas.getByRole('button', { name: 'How are fees calculated?' });
    const last = canvas.getByRole('button', { name: 'Dedicated account manager' });
    await userEvent.click(first);
    await expect(first).toHaveAttribute('aria-expanded', 'false');
    await userEvent.keyboard('{ArrowDown}');
    const second = canvas.getByRole('button', { name: 'When do transfers settle?' });
    await expect(second).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(second).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getByText(/Domestic transfers settle/)).toBeVisible();
    await userEvent.keyboard('{End}');
    await expect(last).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(last).toHaveAttribute('aria-expanded', 'false');
    await userEvent.keyboard('{ArrowUp}{Home}');
    await expect(first).toHaveFocus();
  },
};
