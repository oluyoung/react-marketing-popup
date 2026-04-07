import React from 'react'
import { useInactivityTrigger } from '../../hooks/useInactivityTrigger';
import { Banner, type BannerProps } from '../../components/Banner';
import { Popout, type PopoutProps } from '../../components/Popout';
import { SlideIn, type SlideInProps } from '../../components/SlideIn';
import type { PopupWithTriggerProps } from './PopupsWithTrigger';

export const BannerByInactivity: React.FC<BannerProps & PopupWithTriggerProps> = (props) => {
  useInactivityTrigger({ ...props.triggerProps, onOpenChange: props.onOpenChange });

  return (
    <Banner {...props}>
      {props.children}
    </Banner>
  )
}

export const PopoutByInactivity: React.FC<PopoutProps & PopupWithTriggerProps> = (props) => {
  useInactivityTrigger({ ...props.triggerProps, onOpenChange: props.onOpenChange });

  return (
    <Popout {...props}>
      {props.children}
    </Popout>
  );
}

export const SlideInByInactivity: React.FC<SlideInProps & PopupWithTriggerProps> = (props) => {
  useInactivityTrigger({ ...props.triggerProps, onOpenChange: props.onOpenChange });

  return (
    <SlideIn {...props}>
      {props.children}
    </SlideIn>
  )
}
