import React from 'react'
import { useTimerTrigger } from '../../hooks/useTimerTrigger';
import { Banner, type BannerProps } from '../../components/Banner';
import { Popout, type PopoutProps } from '../../components/Popout';
import { SlideIn, type SlideInProps } from '../../components/SlideIn';
import { useTriggerPersistence } from '../../hooks/useTriggerPersistence';
import type { PopupWithTriggerProps } from './PopupsWithTrigger';
import styles from './PopupViews.module.css';

export const BannerWithTriggerPersistence: React.FC<BannerProps & PopupWithTriggerProps> = (props) => {
  const [fired] = useTimerTrigger({ ...props.triggerProps, onOpenChange: props.onOpenChange });
  const { hasSeen } = useTriggerPersistence({
    id: props.id || 'rmp-banner-persisted',
    fired,
    isOk: props.isOk,
    open: props.open
  });

  return (
    <Banner {...props} open={props.open && !hasSeen()} closeBtnClassname={styles.clostBtn}>
      {props.children}
    </Banner>
  )
}

export const PopoutWithTriggerPersistence: React.FC<PopoutProps & PopupWithTriggerProps> = (props) => {
  const [fired] = useTimerTrigger({ ...props.triggerProps, onOpenChange: props.onOpenChange });
  const { hasSeen } = useTriggerPersistence({
    id: props.id || 'rmp-popout-persisted',
    fired,
    isOk: props.isOk,
    open: props.open
  });
  return (
    <Popout {...props} open={props.open && !hasSeen()} closeBtnClassname={styles.clostBtn}>
      {props.children}
    </Popout>
  );
}

export const SlideInWithTriggerPersistence: React.FC<SlideInProps & PopupWithTriggerProps> = (props) => {
  const [fired] = useTimerTrigger({ ...props.triggerProps, onOpenChange: props.onOpenChange });
  const { hasSeen } = useTriggerPersistence({
    id: props.id || 'rmp-slideIn-persisted',
    fired,
    isOk: props.isOk,
    open: props.open
  });

  return (
    <SlideIn {...props} open={props.open && !hasSeen()} closeBtnClassname={styles.clostBtn}>
      {props.children}
    </SlideIn>
  );
}