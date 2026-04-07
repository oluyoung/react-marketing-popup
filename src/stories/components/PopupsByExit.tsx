import React from 'react';
import { useExitTrigger } from '../../hooks/useExitTrigger';
import { Banner, type BannerProps } from '../../components/Banner';
import { Popout, type PopoutProps } from '../../components/Popout';
import { SlideIn, type SlideInProps } from '../../components/SlideIn';
import type { PopupWithTriggerProps } from './PopupsWithTrigger';

export const BannerByExit: React.FC<BannerProps & PopupWithTriggerProps> = (props) => {
  useExitTrigger({ ...props.triggerProps, onOpenChange: props.onOpenChange });

  return (
    <Banner {...props}>
      {props.children}
    </Banner>
  );
};

export const PopoutByExit: React.FC<PopoutProps & PopupWithTriggerProps> = (props) => {
  useExitTrigger({ ...props.triggerProps, onOpenChange: props.onOpenChange });

  return (
    <Popout {...props}>
      {props.children}
    </Popout>
  );
};

export const SlideInByExit: React.FC<SlideInProps & PopupWithTriggerProps> = (props) => {
  useExitTrigger({ ...props.triggerProps, onOpenChange: props.onOpenChange });

  return (
    <SlideIn {...props}>
      {props.children}
    </SlideIn>
  );
};

