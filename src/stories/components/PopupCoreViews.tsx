import React, { useState } from "react";
import { usePersistence } from "../../hooks/usePersistence";
import styles from "./PopupViews.module.css";

interface CoreViewProps<T> {
  Component: React.ComponentType<T>;
  args: T;
  id: string;
  renderContent: (helpers: { setOk: () => void }) => React.ReactNode;
}

export function CoreView<T>({
  Component,
  args,
  id,
  renderContent,
}: CoreViewProps<T>) {
  const [open, setOpen] = useState(false);
  const [ok, setOk] = useState(false);
  const handleOk = () => setOk(true);

  return (
    <div className={styles.container}>
      <div className={styles.centerContent}>
        <button
          onClick={() => {
            setOk(false);
            setOpen(true);
          }}
          className={styles.showMeBtn}
        >
          Show Me
        </button>
      </div>
      <Component
        {...args}
        id={id}
        open={open}
        onOpenChange={setOpen}
        isOk={ok}
        closeOnOk
        closeBtnClassname={styles.closeBtn}
      >
        {renderContent({ setOk: handleOk })}
      </Component>
    </div>
  );
}

interface CorePersistenceViewProps<T> {
  Component: React.ComponentType<T>;
  args: T;
  id: string;
  persistenceKey: string;
  renderContent: (helpers: { setOk: () => void }) => React.ReactNode;
}

export function CorePersistenceView<T>({
  Component,
  args,
  id,
  persistenceKey,
  renderContent,
}: CorePersistenceViewProps<T>) {
  const [open, setOpen] = useState(false);
  const [ok, setOk] = useState(false);
  const { hasSeen, markSeen, clear } = usePersistence(persistenceKey);
  const handleOk = () => setOk(true);

  return (
    <div className={styles.container}>
      <div className={styles.centerContent}>
        <button
          onClick={() => {
            setOk(false);
            setOpen(true);
          }}
          className={styles.showMeBtn}
        >
          Show Me
        </button>
        <button
          onClick={() => {
            clear();
            window.location.reload();
          }}
          className={styles.resetBtn}
        >
          Reset Persistence
        </button>
      </div>
      <Component
        {...args}
        id={id}
        open={open && !hasSeen()}
        onOpenChange={setOpen}
        isOk={ok}
        closeOnOk
        onClose={markSeen}
        closeBtnClassname={styles.closeBtn}
      >
        {renderContent({ setOk: handleOk })}
      </Component>
    </div>
  );
}