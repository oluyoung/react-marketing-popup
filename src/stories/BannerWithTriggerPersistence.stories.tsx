import type { Meta, StoryObj } from '@storybook/react';
import { BannerWithTrigger } from './components/PopupsWithTrigger';
import { addDisableToProps } from './utils/add-disabled-to-props';
import { BannerWithTriggerPersistence } from "./components/PopupsWithTriggerPersistence";
import { BannerTriggerPersistenceView } from './components/PopupsTriggerPersistenceViews';

const disabledProps = ['open', 'onOpenChange', 'onClose', 'children', 'elemProps', 'triggerProps', 'trigger', 'isOk'];

const meta: Meta<typeof BannerWithTrigger> = {
  title: 'Banner/BannerWithTriggerPersistence',
  component: BannerWithTriggerPersistence,
  parameters: { layout: 'centered' },
  args: {
    position: "bottom",
    duration: 300,
    animation: "slide",
  },
  argTypes: {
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
  render: (args) => <BannerTriggerPersistenceView {...args} />,
};
