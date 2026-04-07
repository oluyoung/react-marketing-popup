import type { Meta, StoryObj } from "@storybook/react";
import { BannerWithTrigger } from "./components/PopupsWithTrigger";
import { addDisableToProps } from "./utils/add-disabled-to-props";
import { BannerTriggerView } from "./components/PopupsTriggerViews";

const disabledProps = [
  "open",
  "onOpenChange",
  "onClose",
  "children",
  "elemProps",
  "triggerProps",
  "trigger",
  "isOk",
];

const meta: Meta<typeof BannerWithTrigger> = {
  title: "Banner/Banner With Trigger",
  component: BannerWithTrigger,
  parameters: { layout: "centered" },
  args: {
    position: "bottom",
    duration: 300,
    animation: "slide",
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
    ...addDisableToProps(disabledProps),
  },
};
export default meta;

type Story = StoryObj<typeof meta>;

export const Timer: Story = {
  args: {
    trigger: "timer",
    triggerProps: { ms: 3000 },
  },
  render: (args) => <BannerTriggerView {...args} />,
};

export const ExitIntent: Story = {
  args: {
    trigger: "exit",
  },
  render: (args) => <BannerTriggerView {...args} />,
};

export const ScrollTrigger: Story = {
  args: {
    trigger: "scroll",
    triggerProps: {
      percent: 30,
    },
  },
  render: (args) => <BannerTriggerView {...args} />,
};

export const Inactivity: Story = {
  args: {
    trigger: "inactivity",
    triggerProps: {
      ms: 3000,
    },
  },
  render: (args) => <BannerTriggerView {...args} />,
};
