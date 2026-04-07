import React from 'react'
import { useScrollTrigger } from '../../hooks/useScrollTrigger';
import { Banner, type BannerProps } from '../../components/Banner';
import { Popout, type PopoutProps } from '../../components/Popout';
import { SlideIn, type SlideInProps } from '../../components/SlideIn';
import type { PopupWithTriggerProps } from './PopupsWithTrigger';

export const BannerByScroll: React.FC<BannerProps & PopupWithTriggerProps> = (props) => {
  useScrollTrigger({ ...props.triggerProps, onOpenChange: props.onOpenChange });

  return (
    <Banner {...props}>
      {props.children}
    </Banner>
  )
}

export const PopoutByScroll: React.FC<PopoutProps & PopupWithTriggerProps> = (props) => {
  useScrollTrigger({ ...props.triggerProps, onOpenChange: props.onOpenChange });

  return (
    <Popout {...props}>
      {props.children}
    </Popout>
  );
}

export const SlideInByScroll: React.FC<SlideInProps & PopupWithTriggerProps> = (props) => {
  useScrollTrigger({ ...props.triggerProps, onOpenChange: props.onOpenChange });

  return (
    <SlideIn {...props}>
      {props.children}
    </SlideIn>
  )
}
