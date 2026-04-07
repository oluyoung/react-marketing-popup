import React from 'react'
import { useTimerTrigger } from '../../hooks/useTimerTrigger';
import { Banner, type BannerProps } from '../../components/Banner';
import { Popout, type PopoutProps } from '../../components/Popout';
import { SlideIn, type SlideInProps } from '../../components/SlideIn';
import type { PopupWithTriggerProps } from './PopupsWithTrigger';
import styles from './PopupViews.module.css';

export const BannerByTimer: React.FC<BannerProps & PopupWithTriggerProps> = (props) => {
  useTimerTrigger({ ...props.triggerProps, onOpenChange: props.onOpenChange });

  return (
    <Banner {...props} closeBtnClassname={styles.closeBtn}>
      {props.children}
    </Banner>
  )
}

export const PopoutByTimer: React.FC<PopoutProps & PopupWithTriggerProps> = (props) => {
  useTimerTrigger({ ...props.triggerProps, onOpenChange: props.onOpenChange });

  return (
    <Popout {...props} closeBtnClassname={styles.closeBtn}>
      {props.children}
    </Popout>
  );
}

export const SlideInByTimer: React.FC<SlideInProps & PopupWithTriggerProps> = (props) => {
  useTimerTrigger({ ...props.triggerProps, onOpenChange: props.onOpenChange });

  return (
    <SlideIn {...props} closeBtnClassname={styles.closeBtn}>
      {props.children}
    </SlideIn>
  )
}
