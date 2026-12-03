"use client";

import {
  Children,
  useContext,
  useRef,
  type PointerEvent,
  type ReactNode,
} from "react";
import { HiXMark } from "react-icons/hi2";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  stagger,
  useIsPresent,
  type Variants,
} from "motion/react";
import {
  Menu,
  MenuItem,
  MenuTrigger,
  OverlayTriggerStateContext,
  Popover,
} from "react-aria-components";
import type { DropdownMenuItemProps, DropdownMenuProps } from "@/types";

import styles from "./DropdownMenu.module.scss";

// ---- motion components ----
export { MenuTrigger };
const MotionPopover = motion.create(Popover);

// ---- constants ----
const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;
const ITEM_STAGGER = 0.035;
const ITEM_STAGGER_START = 0.02;
const ITEM_DURATION = 0.16;
const POPOVER_DURATION = 0.16;

const getRevealDuration = (itemCount: number) =>
  ITEM_STAGGER_START +
  Math.max(itemCount - 1, 0) * ITEM_STAGGER +
  ITEM_DURATION;

// ---- motion variants for popover ----
const POPOVER_VARIANTS: Variants = {
  hidden: { opacity: 0, y: -6, scale: 0.98, height: 0 },
  visible: (itemCount: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    height: "auto",
    transition: {
      duration: POPOVER_DURATION,
      ease: EASE_OUT_EXPO,
      height: {
        duration: getRevealDuration(itemCount),
        ease: EASE_OUT_EXPO,
      },
      delayChildren: stagger(ITEM_STAGGER, { startDelay: ITEM_STAGGER_START }),
    },
  }),
};

// ---- motion exit variants for popover when it is exiting ----
const POPOVER_EXIT = {
  opacity: 0,
  y: -4,
  scale: 0.98,
  transition: { duration: 0.1, ease: "easeIn" },
} as const;

// ---- motion variants for menu items ----
const ITEM_VARIANTS: Variants = {
  hidden: { opacity: 0, y: -10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: ITEM_DURATION, ease: EASE_OUT_EXPO },
  },
};

// ---- motion variants for trigger icon ----
const TRIGGER_ICON_MOTION = {
  initial: { opacity: 0, rotate: -90, scale: 0.3 },
  animate: { opacity: 1, rotate: 0, scale: 1 },
  exit: { opacity: 0, rotate: 90, scale: 0.3 },
  transition: { duration: 0.2, ease: EASE_OUT_EXPO },
} as const;

// ---- component: swaps to a close icon while the menu is open ----
export function DropdownTriggerIcon({ icon }: { icon: ReactNode }) {
  const isOpen = useContext(OverlayTriggerStateContext)?.isOpen ?? false;

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={isOpen ? "close" : "open"}
          className={styles.triggerIcon}
          aria-hidden="true"
          {...TRIGGER_ICON_MOTION}
        >
          {isOpen ? <HiXMark className={styles.triggerIcon__close} /> : icon}
        </motion.span>
      </AnimatePresence>
    </MotionConfig>
  );
}

// ---- component ----
export default function DropdownMenu(props: DropdownMenuProps) {
  const triggerState = useContext(OverlayTriggerStateContext);

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {triggerState?.isOpen ? (
          <DropdownMenuContent {...props} onClose={triggerState.close} />
        ) : null}
      </AnimatePresence>
    </MotionConfig>
  );
}

// ---- component: dropdown menu content ----
function DropdownMenuContent({
  children,
  orientation = "vertical",
  className = "",
  placement = "bottom end",
  offset = 8,
  onClose,
  ...menuProps
}: DropdownMenuProps & { onClose: () => void }) {
  const isPresent = useIsPresent();
  const itemCount = Children.count(children);
  const indicatorRef = useRef<HTMLSpanElement>(null);

  // ---- hover indicator ----
  const moveIndicator = (event: PointerEvent<HTMLDivElement>) => {
    const indicator = indicatorRef.current;
    const item = (event.target as HTMLElement).closest<HTMLElement>(
      '[role="menuitem"]',
    );
    if (!indicator || !item) return;

    if (item.hasAttribute("data-active")) {
      delete indicator.dataset.visible;
      return;
    }

    const wasHidden = !indicator.dataset.visible;
    indicator.style.transform = `translate(${item.offsetLeft}px, ${item.offsetTop}px)`;
    indicator.style.width = `${item.offsetWidth}px`;
    indicator.style.height = `${item.offsetHeight}px`;

    if (wasHidden) {
      void indicator.offsetWidth;
      indicator.dataset.visible = "true";
    }
  };

  const hideIndicator = () => {
    if (indicatorRef.current) delete indicatorRef.current.dataset.visible;
  };

  return (
    <MotionPopover
      isOpen
      isExiting={!isPresent}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
      placement={placement}
      offset={offset}
      className={`${styles.popover} ${className}`}
      variants={POPOVER_VARIANTS}
      custom={itemCount}
      initial="hidden"
      animate="visible"
      exit={POPOVER_EXIT}
    >
      <span
        ref={indicatorRef}
        className={styles.indicator}
        aria-hidden="true"
      />
      <Menu
        {...menuProps}
        className={`${styles.menu} ${styles[`menu--${orientation}`]}`}
        onPointerMove={moveIndicator}
        onPointerLeave={hideIndicator}
      >
        {children}
      </Menu>
    </MotionPopover>
  );
}

// ---- component: dropdown menu item ----
export function DropdownMenuItem({
  children,
  className = "",
  isActive = false,
  textValue,
  icon,
  label,
  ...rest
}: DropdownMenuItemProps) {
  const content = children ?? (
    <>
      {icon != null ? (
        <span className={styles.item__icon} aria-hidden="true">
          {icon}
        </span>
      ) : null}
      {label != null ? (
        <span className={styles.item__label}>{label}</span>
      ) : null}
    </>
  );

  return (
    <MenuItem
      {...rest}
      className={`${styles.item} ${className}`}
      textValue={
        textValue ??
        (typeof label === "string"
          ? label
          : typeof children === "string"
            ? children
            : undefined)
      }
      data-active={isActive || undefined}
    >
      <motion.span className={styles.item__content} variants={ITEM_VARIANTS}>
        {content}
      </motion.span>
    </MenuItem>
  );
}
