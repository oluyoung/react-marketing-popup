import type { Meta, StoryObj } from '@storybook/react';
import { SlideInWithTrigger } from './components/PopupsWithTrigger';
import { addDisableToProps } from './utils/add-disabled-to-props';
import { SlideInWithTriggerPersistence } from "./components/PopupsWithTriggerPersistence";
import { SlideInTriggerPersistenceView } from './components/PopupsTriggerPersistenceViews';

const disabledProps = ['open', 'onOpenChange', 'onClose', 'children', 'elemProps', 'triggerProps', 'trigger', 'isOk', 'wrapperClassName', 'containerClassName', 'contentClassName', 'elemProps'];

const meta: Meta<typeof SlideInWithTrigger> = {
  title: 'SlideIn/SlideInWithTriggerPersistence',
  component: SlideInWithTriggerPersistence,
  parameters: { layout: 'centered' },
  args: {
    position: 'left',
    duration: 300,
    animation: 'slide'
  },
  argTypes: {
    position: { 
      control: 'radio',
      options: ['left', 'right']
    },
    duration: {
      control: { type: 'range', min: 300, max: 10000, step: 100 }
    },
    animation: {
      control: 'radio',
      options: ['slide', 'fade', 'bounce']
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
  render: (args) => <SlideInTriggerPersistenceView {...args} />,
};
