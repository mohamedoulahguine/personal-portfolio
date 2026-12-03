import { motion } from "motion/react";
import { SKILL_CATEGORY_LABELS, type Skill } from "@/data";

import styles from "./SkillItem.module.scss";

const LAYOUT_TRANSITION = {
  type: "spring",
  bounce: 0.15,
  duration: 0.5,
} as const;

interface SkillItemProps {
  skill: Skill;
  layoutId?: string;
}

export default function SkillItem({ skill, layoutId }: SkillItemProps) {
  const SkillIcon = skill.icon;

  return (
    <div className={styles.item}>
      <motion.span
        className={styles.item__icon}
        style={{ color: skill.color } as React.CSSProperties}
        aria-hidden="true"
        layoutId={layoutId ? `${layoutId}-icon` : undefined}
        layoutCrossfade={false}
        transition={LAYOUT_TRANSITION}
      >
        <SkillIcon />
      </motion.span>

      <div className={styles.item__meta}>
        <motion.span
          className={styles.item__name}
          layoutId={layoutId ? `${layoutId}-title` : undefined}
          layoutCrossfade={false}
          transition={LAYOUT_TRANSITION}
        >
          {skill.name}
        </motion.span>
        <span className={styles.item__category}>
          {SKILL_CATEGORY_LABELS[skill.category]}
        </span>
      </div>
    </div>
  );
}
