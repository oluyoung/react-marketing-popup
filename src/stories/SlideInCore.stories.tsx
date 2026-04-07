import type { Meta, StoryObj } from '@storybook/react';
import { SlideIn as SlideInCore } from '../components/SlideIn/SlideIn';
import { addDisableToProps } from './utils/add-disabled-to-props';
import { SlideInContent } from './components/PopupsTriggerViews';
import { CorePersistenceView, CoreView } from './components/PopupCoreViews';

const disabledProps = ['open', 'onOpenChange', 'onClose', 'children', 'elemProps', 'triggerProps', 'trigger', 'isOk'];

const meta: Meta<typeof SlideInCore> = {
  title: 'SlideIn',
  component: SlideInCore,
  args: {
    open: false,
    position: 'right',
    duration: 300,
    animation: 'slide',
  },
  argTypes: {
    open: { control: 'boolean' },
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

export const SlideIn: Story = {
  render: (args) => (
    <CoreView
      Component={SlideInCore}
      args={args}
      id={`slideIn-${args.position}-${args.animation}`}
      renderContent={({ setOk }) => (
        <SlideInContent position={args.position as string} handleOk={setOk} />
      )}
    />
  ),
};

export const SlideInPersistence: Story = {
  render: (args) => (
    <CorePersistenceView
      Component={SlideInCore}
      args={args}
      id={`slideIn-${args.position}-${args.animation}`}
      persistenceKey="banner-persisted"
      renderContent={({ setOk }) => (
        <SlideInContent position={args.position as string} handleOk={setOk} />
      )}
    />
  ),
};
