import type { Meta, StoryObj } from '@storybook/react';
import { Banner as BannerCore } from '../components/Banner';
import { addDisableToProps } from './utils/add-disabled-to-props';
import { BannerContent } from './components/PopupsTriggerViews';
import { CorePersistenceView, CoreView } from './components/PopupCoreViews';

const disabledProps = ['open', 'onOpenChange', 'onClose', 'children', 'elemProps', 'triggerProps', 'trigger', 'isOk'];

const meta: Meta<typeof BannerCore> = {
  title: 'Banner',
  component: BannerCore,
  args: {
    open: false,
    position: 'bottom',
    duration: 300,
    animation: 'slide',
  },
  argTypes: {
    position: {
      control: 'radio',
      options: ['top', 'bottom', 'left', 'right']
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

export const Banner: Story = {
  render: (args) => (
    <CoreView
      Component={BannerCore}
      args={args}
      id={`banner-${args.position}-${args.animation}`}
      renderContent={({ setOk }) => (
        <BannerContent position={args.position} handleOk={setOk} />
      )}
    />
  ),
};

export const BannerWithPersistence: Story = {
  render: (args) => (
    <CorePersistenceView
      Component={BannerCore}
      args={args}
      id={`banner-${args.position}-${args.animation}`}
      persistenceKey="banner-persisted"
      renderContent={({ setOk }) => (
        <BannerContent position={args.position} handleOk={setOk} />
      )}
    />
  ),
};