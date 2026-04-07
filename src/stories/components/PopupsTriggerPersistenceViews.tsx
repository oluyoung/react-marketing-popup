import React, { useMemo } from 'react'
import { BannerWithTriggerPersistence, PopoutWithTriggerPersistence, SlideInWithTriggerPersistence } from './PopupsWithTriggerPersistence';
import { reset } from '../utils/reset-persistence';
import { getInstruction } from '../utils';
import cn from 'classnames';
import { BannerContent, ScrollPiece, SlideInContent } from './PopupsTriggerViews';
import { PopoutCenter } from '../../templates/popout/Center';
import styles from './PopupViews.module.css';

const ResetPiece = ({ instructions  = ''}) => (
  <div>
    <p>{instructions}</p>
    <button onClick={reset} className={styles.showMeBtn}>Reset Persistence</button>
    <p><em>If you refresh the banner will not show again unless you reset persistence</em></p>
  </div>
)

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const BannerTriggerPersistenceView = (args: any) => {
  const [open, setOpen] = React.useState(false);
  const [ok, setOk] = React.useState(false);
  
  const handleOk = () => setOk(true);

  const instructions = useMemo(() => getInstruction(args.trigger, args.triggerProps, 'Banner'), [args.trigger, args.triggerProps]);

  return (
    <div className={styles.viewWrap}>
      <div className={cn(styles.content, { [styles.scrolled]: args.trigger === 'scroll' })}>
        <ResetPiece instructions={instructions} />
      </div>

      <BannerWithTriggerPersistence
        {...args}
        id={`${args.trigger}-${args.position}-${args.animation}`}
        open={open}
        onOpenChange={(value) => {
          if (!value) setOk(false);
          setOpen(value);
        }}
        isOk={ok}
        closeOnOk
      >
        <BannerContent position={args.position} handleOk={handleOk} />
      </BannerWithTriggerPersistence>
    </div>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const PopoutTriggerPersistenceView = (args: any) => {
  const [open, setOpen] = React.useState(false);
  const [ok, setOk] = React.useState(false);

  const instructions = useMemo(() => getInstruction(args.trigger, args.triggerProps, 'Popsout'), [args.trigger, args.triggerProps])

  return (
    <div className={styles.viewWrap}>
      <div className={cn(styles.content, { [styles.scrolled]: args.trigger === 'scroll' })}>
        <ResetPiece instructions={instructions} />
        {args.trigger === 'scroll' && <ScrollPiece />}
      </div>

      <PopoutWithTriggerPersistence
        {...args}
        id={`${args.trigger}-${args.position}-${args.animation}`}
        open={open}
        onOpenChange={(value) => {
          if (!value) setOk(false);
          setOpen(value);
        }}
        isOk={ok}
        closeOnOk
      >
        <PopoutCenter onOk={() => setOk(true)} />
      </PopoutWithTriggerPersistence>
    </div>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const SlideInTriggerPersistenceView = (args: any) => {
  const [open, setOpen] = React.useState(false);
  const [ok, setOk] = React.useState(false);

  const instructions = useMemo(() => getInstruction(args.trigger, args.triggerProps, 'SlideIn'), [args.trigger, args.triggerProps])

  const handleOk = () => setOk(true);

  return (
    <div className={styles.viewWrap}>
      <div className={cn(styles.content, { [styles.scrolled]: args.trigger === 'scroll' })}>
        <ResetPiece instructions={instructions} />
        {args.trigger === 'scroll' && <ScrollPiece />}
      </div>

      <SlideInWithTriggerPersistence
        {...args}
        id={`${args.trigger}-${args.position}-${args.animation}`}
        open={open}
        onOpenChange={(value) => {
          if (!value) setOk(false);
          setOpen(value);
        }}
        isOk={ok}
        closeOnOk
      >
        <SlideInContent position={args.position} handleOk={handleOk} />
      </SlideInWithTriggerPersistence>
    </div>
  );
}