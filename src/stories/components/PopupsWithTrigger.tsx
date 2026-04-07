import { Popout as PopoutCore, type PopoutProps } from '../../components/Popout';
import { Banner as BannerCore, type BannerProps } from '../../components/Banner';
import { SlideIn as SlideInCore, type SlideInProps } from '../../components/SlideIn';
import { BannerByExit, PopoutByExit, SlideInByExit } from './PopupsByExit';
import { PopoutByInactivity, BannerByInactivity, SlideInByInactivity } from './PopupsByInactivity';
import { BannerByScroll, PopoutByScroll, SlideInByScroll } from './PopupsByScroll';
import { BannerByTimer, PopoutByTimer, SlideInByTimer } from './PopupsByTimer';
import styles from './PopupViews.module.css';

type Triggers = "exit" | "inactivity" | "scroll" | "timer";

export type PopupWithTriggerProps = {
    /** Props for trigger as defined in the selected trigger's hook */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  triggerProps?: any;

  /** Trigger function to call */
  trigger?: Triggers;
}

export const PopoutWithTrigger: React.FC<PopoutProps & PopupWithTriggerProps> = ({
  trigger,
  ...props
}) => {
  let PopoutComponent = PopoutCore;
  if (trigger === 'timer') PopoutComponent = PopoutByTimer;
  if (trigger === 'scroll') PopoutComponent = PopoutByScroll;
  if (trigger === 'inactivity') PopoutComponent = PopoutByInactivity;
  if (trigger === 'exit') PopoutComponent = PopoutByExit;

  return (
    <PopoutComponent {...props} closeBtnClassname={styles.clostBtn}>
      {props.children}
    </PopoutComponent>
  )
};

export const BannerWithTrigger: React.FC<BannerProps & PopupWithTriggerProps> = ({
  trigger,
  ...props
}) => {
  let BannerComponent = BannerCore;
  if (trigger === 'timer') BannerComponent = BannerByTimer;
  if (trigger === 'exit') BannerComponent = BannerByExit;
  if (trigger === 'scroll') BannerComponent = BannerByScroll;
  if (trigger === 'inactivity') BannerComponent = BannerByInactivity;

  return (
    <BannerComponent {...props} closeBtnClassname={styles.clostBtn}>
      {props.children}
    </BannerComponent>
  )
};

export const SlideInWithTrigger: React.FC<SlideInProps & PopupWithTriggerProps> = ({
  trigger,
  ...props
}) => {
  let SlideInComponent = SlideInCore;
  if (trigger === 'timer') SlideInComponent = SlideInByTimer;
  if (trigger === 'exit') SlideInComponent = SlideInByExit;
  if (trigger === 'scroll') SlideInComponent = SlideInByScroll;
  if (trigger === 'inactivity') SlideInComponent = SlideInByInactivity;

  return (
    <SlideInComponent {...props} closeBtnClassname={styles.clostBtn}>
      {props.children}
    </SlideInComponent>
  )
};
