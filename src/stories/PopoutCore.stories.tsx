import type { Meta, StoryObj } from '@storybook/react';
import { Popout as PopoutCore } from '../components/Popout';
import { addDisableToProps } from './utils/add-disabled-to-props';
import { PopoutCenter } from '../templates/popout/Center';
import { CorePersistenceView, CoreView } from './components/PopupCoreViews';

const disabledProps = ['open', 'onOpenChange', 'onClose', 'children', 'elemProps', 'triggerProps', 'trigger', 'isOk'];

const meta: Meta<typeof PopoutCore> = {
  title: 'Popout',
  component: PopoutCore,
  args: {
    duration: 300,
    animation: 'zoom',
    closeOnOverlay: true,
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

export const Popout: Story = {
  render: (args) => (
    <CoreView
      Component={PopoutCore}
      args={args}
      id={`popout-${args.animation}`}
      renderContent={({ setOk }) => (
        <PopoutCenter onOk={setOk} />
      )}
    />
  ),
};

export const PopoutWithPersistence: Story = {
  render: (args) => (
    <CorePersistenceView
      Component={PopoutCore}
      args={args}
      id={`popout-${args.animation}`}
      persistenceKey="popout-persisted"
      renderContent={({ setOk }) => (
        <PopoutCenter onOk={setOk} />
      )}
    />
  ),
};
