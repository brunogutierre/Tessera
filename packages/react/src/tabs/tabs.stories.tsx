import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { TabPanel, Tabs } from './tabs.js';

/** The Stat markup with the shared classes, until Stat has a React component. */
function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="tes-stat">
      <span className="tes-stat__label" data-tes-part="label">
        {label}
      </span>
      <span className="tes-stat__value" data-tes-part="value">
        {value}
      </span>
    </div>
  );
}

const meta = {
  title: 'Components/Tabs',
  // Unique across the composed Storybooks: the Angular story of the same title has the plain id.
  id: 'react-components-tabs',
  component: Tabs,
  subcomponents: { TabPanel },
  render: () => (
    <Tabs label="Patient record">
      <TabPanel value="summary" label="Summary">
        <div className="sb-row" style={{ gap: 'var(--tes-space-8)' }}>
          <Stat label="Next visit" value="12 Dec" />
          <Stat label="Open prescriptions" value="3" />
        </div>
      </TabPanel>
      <TabPanel value="history" label="History">
        <p>Annual check-up, 4 March 2026.</p>
      </TabPanel>
      <TabPanel value="billing" label="Billing" disabled>
        <p>Restricted to the billing team.</p>
      </TabPanel>
      <TabPanel value="documents" label="Documents">
        <p>2 signed consent forms.</p>
      </TabPanel>
    </Tabs>
  ),
  parameters: {
    docs: {
      description: {
        component:
          "Tabs over React Aria's tab hooks: tabs are built from the `TabPanel` labels; one tab stop, " +
          'arrow keys (flipped in RTL), Home and End, selection follows focus. Arrow keys skip disabled ' +
          'tabs. Hidden panels are `inert` and not displayed, but stay mounted, so their state ' +
          'survives a switch.',
      },
    },
  },
} satisfies Meta<typeof Tabs>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    canvas.getByRole('tab', { name: 'Summary' }).focus();
    // The next item is to the left in right-to-left layouts.
    await userEvent.keyboard(document.dir === 'rtl' ? '{ArrowLeft}' : '{ArrowRight}');
    await expect(canvas.getByRole('tab', { name: 'History' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await expect(await canvas.findByRole('tabpanel', { name: 'History' })).toBeVisible();
  },
};

export const KeepsPanelState: Story = {
  render: () => (
    <Tabs label="Profile">
      <TabPanel value="name" label="Name">
        <label>
          Display name <input defaultValue="" />
        </label>
      </TabPanel>
      <TabPanel value="notes" label="Notes">
        <p>No notes.</p>
      </TabPanel>
    </Tabs>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('textbox', { name: 'Display name' }), 'Ada');
    await userEvent.click(canvas.getByRole('tab', { name: 'Notes' }));
    await userEvent.click(canvas.getByRole('tab', { name: 'Name' }));
    await expect(canvas.getByRole('textbox', { name: 'Display name' })).toHaveValue('Ada');
  },
};

export const RightToLeft: Story = { globals: { dir: 'rtl' } };
