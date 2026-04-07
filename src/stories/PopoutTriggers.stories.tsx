import type { Meta, StoryObj } from '@storybook/react';
import { PopoutWithTrigger } from './components/PopupsWithTrigger';
import { addDisableToProps } from './utils/add-disabled-to-props';
import { PopoutTriggerView } from './components/PopupsTriggerViews';

const disabledProps = ['open', 'onOpenChange', 'onClose', 'children', 'elemProps', 'triggerProps', 'trigger', 'isOk'];

const meta: Meta<typeof PopoutWithTrigger> = {
  title: 'Popout/Popout With Trigger',
  component: PopoutWithTrigger,
  parameters: { layout: 'centered' },
  args: {
    duration: 300,
    animation: 'fade'
  },
  argTypes: {
    duration: {
      control: { type: 'range', min: 300, max: 10000, step: 100 }
    },
    animation: {
      control: 'radio',
      options: ['zoom', 'fade', 'bounce']
    },
    ...addDisableToProps(disabledProps)
  },
};
export default meta;

type Story = StoryObj<typeof meta>;

export const Timer: Story = {
  args: {
    trigger: 'timer',
    triggerProps: { ms: 3000 },
  },
  render: (args) => <PopoutTriggerView {...args} />
};

export const ExitIntent: Story = {
  args: {
    trigger: 'exit',
    triggerProps: {}
  },
  render: (args) => <PopoutTriggerView {...args} />
};

export const ScrollTrigger: Story = {
  args: {
    trigger: 'scroll',
    triggerProps: { percent: 30 },
  },
  render: (args) => <PopoutTriggerView {...args} />
};

export const Inactivity: Story = {
  args: {
    trigger: 'inactivity',
    triggerProps: { ms: 3000 },
  },
  render: (args) => <PopoutTriggerView {...args} />
};
