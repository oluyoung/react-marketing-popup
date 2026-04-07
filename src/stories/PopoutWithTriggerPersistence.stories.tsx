import type { Meta, StoryObj } from '@storybook/react';
import { PopoutWithTrigger } from './components/PopupsWithTrigger';
import { addDisableToProps } from './utils/add-disabled-to-props';
import { PopoutWithTriggerPersistence } from "./components/PopupsWithTriggerPersistence";
import { PopoutTriggerPersistenceView } from './components/PopupsTriggerPersistenceViews';

const disabledProps = ['open', 'onOpenChange', 'onClose', 'children', 'elemProps', 'triggerProps', 'trigger', 'isOk'];

const meta: Meta<typeof PopoutWithTrigger> = {
  title: 'Popout/Popout With Trigger Persistence',
  component: PopoutWithTriggerPersistence,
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
    triggerProps: { ms: 1500 },
  },
  render: (args) => <PopoutTriggerPersistenceView {...args} />,
};
