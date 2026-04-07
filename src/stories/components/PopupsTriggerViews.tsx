import React, { useMemo } from 'react'
import { BannerWithTrigger, PopoutWithTrigger, SlideInWithTrigger } from './PopupsWithTrigger';
import { reset } from '../utils/reset-persistence';
import { getInstruction } from '../utils';
import cn from 'classnames';
import { BannerTop } from '../../templates/banner/Top';
import { BannerLeft } from '../../templates/banner/Left';
import { BannerRight } from '../../templates/banner/Right';
import { BannerBottom } from '../../templates/banner/Bottom';
import { SlideInLeft } from '../../templates/slideIn/Left';
import { SlideInRight } from '../../templates/slideIn/Right';
import { PopoutCenter } from '../../templates/popout/Center';
import styles from './PopupViews.module.css';

export const ScrollPiece = () => (
  <div>
    <br />
    <hr />
    <br />
    <div style={{ maxWidth: 340 }}>
      <p>Lorem ipsum dolor, sit amet consectetur adipisicing elit. Reiciendis pariatur sit optio voluptate iure deleniti rem debitis expedita a sapiente dignissimos quia nobis quidem fugiat, ipsum nostrum hic nesciunt molestias.</p>
      <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Autem, dignissimos quis! Ipsum autem nesciunt error ullam ut animi sunt, odit facere fuga dolorum, rerum consequuntur quae pariatur eos soluta deleniti.</p>
      <p>Lorem ipsum dolor sit, amet consectetur adipisicing elit. Cum, fugiat et. Molestiae animi ratione nemo a, possimus unde, deleniti maiores, eveniet ut sunt fugiat at qui aspernatur illum quae officia.</p>
      <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Earum harum ad voluptates qui non pariatur eos ut numquam deleniti asperiores officiis sapiente cum aliquam impedit, suscipit distinctio veritatis recusandae. Qui.</p>
      <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Quam temporibus doloremque, fugiat quod quo assumenda necessitatibus sapiente ducimus modi cupiditate! Enim, expedita? Maiores nulla dolorum omnis illum, eius ab suscipit.</p>
      <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Quam temporibus doloremque, fugiat quod quo assumenda necessitatibus sapiente ducimus modi cupiditate! Enim, expedita? Maiores nulla dolorum omnis illum, eius ab suscipit.</p>
      <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Quam temporibus doloremque, fugiat quod quo assumenda necessitatibus sapiente ducimus modi cupiditate! Enim, expedita? Maiores nulla dolorum omnis illum, eius ab suscipit.</p>
    </div>
  </div>
)

export const RefreshPiece = ({ instructions = '' }) => (
  <div>
    <p>{instructions}</p>
    <button onClick={reset} className={styles.showMeBtn}>Refresh</button>
    <p><em>Refresh page to see again.</em></p>
  </div>
)

export const BannerContent = ({ position = '', handleOk = () => {} }) => {
  switch (position) {
    case 'top':
      return <BannerTop onOk={handleOk} />
    case 'right':
      return <BannerRight onOk={handleOk} />
    case 'left':
      return <BannerLeft onOk={handleOk} />
    case 'bottom':
    default:
      return <BannerBottom onOk={handleOk} />;
  }
}

export const SlideInContent = ({ position = '', handleOk = () => {} }) => {
  switch (position) {
    case 'right':
      return <SlideInLeft onOk={handleOk} />
    case 'left':
    default:
      return <SlideInRight onOk={handleOk} />;
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const BannerTriggerView = (args: any) => {
  const [open, setOpen] = React.useState(false);
  const [ok, setOk] = React.useState(false);
  
  const handleOk = () => setOk(true);

  const instructions = useMemo(() => getInstruction(args.trigger, args.triggerProps, 'Banner'), [args.trigger, args.triggerProps]);

  return (
    <div className={styles.viewWrap}>
      <div className={cn(styles.content, { [styles.scrolled]: args.trigger === 'scroll' })}>
        <RefreshPiece instructions={instructions} />
        {args.trigger === 'scroll' && <ScrollPiece />}
      </div>

      <BannerWithTrigger
        {...args}
        id={`${args.trigger}-${args.position}-${args.animation}`}
        open={open}
        onOpenChange={(value) => {
          if (!value) setOk(false);
          setOpen(value);
        }}
        isOk={ok}
        closeOnOk
        closeBtnClassname={styles.closeBtn}
      >
        <BannerContent position={args.position} handleOk={handleOk} />
      </BannerWithTrigger>
    </div>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const PopoutTriggerView = (args: any) => {
  const [open, setOpen] = React.useState(false);
  const [ok, setOk] = React.useState(false);

  const instructions = useMemo(() => getInstruction(args.trigger, args.triggerProps, 'Popout'), [args.trigger, args.triggerProps])

  return (
    <div className={styles.viewWrap}>
      <div className={cn(styles.content, { [styles.scrolled]: args.trigger === 'scroll' })}>
        <RefreshPiece instructions={instructions} />
        {args.trigger === 'scroll' && <ScrollPiece />}
      </div>

      <PopoutWithTrigger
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
      </PopoutWithTrigger>
    </div>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const SlideInTriggerView = (args: any) => {
  const [open, setOpen] = React.useState(false);
  const [ok, setOk] = React.useState(false);

  const instructions = useMemo(() => getInstruction(args.trigger, args.triggerProps, 'SlideIn'), [args.trigger, args.triggerProps])

  const handleOk = () => setOk(true);

  return (
    <div className={styles.viewWrap}>
      <div className={cn(styles.content, { [styles.scrolled]: args.trigger === 'scroll' })}>
        <RefreshPiece instructions={instructions} />
        {args.trigger === 'scroll' && <ScrollPiece />}
      </div>

      <SlideInWithTrigger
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
      </SlideInWithTrigger>
    </div>
  );
}
