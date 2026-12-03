import { Button } from "@/components";
import {
  formatSkillCount,
  SKILL_FILTER_OPTIONS,
  type SkillCategory,
  type SkillFilterOption,
} from "@/data";

import styles from "./SkillFilter.module.scss";

interface SkillFilterProps {
  activeId: SkillFilterOption["id"];
  counts: Record<"all" | SkillCategory, number>;
  shownCount: number;
  totalCount: number;
  onChange: (id: SkillFilterOption["id"]) => void;
}

export default function SkillFilter({
  activeId,
  counts,
  shownCount,
  totalCount,
  onChange,
}: SkillFilterProps) {
  return (
    <div className={styles.filter}>
      <div
        className={styles.filter__group}
        role="group"
        aria-label="Filter skills"
      >
        {SKILL_FILTER_OPTIONS.map((option) => {
          const isActive = option.id === activeId;
          const count = counts[option.id];

          return (
            <Button
              key={option.id}
              size="sm"
              variant={isActive ? "primary" : "secondary"}
              className={[
                styles.filter__button,
                isActive ? styles["filter__button--active"] : "",
              ]
                .filter(Boolean)
                .join(" ")}
              aria-pressed={isActive}
              onPress={() => onChange(option.id)}
            >
              <span className={styles.filter__label}>{option.label}</span>
              <span className={styles.filter__count}>
                ({formatSkillCount(count)})
              </span>
            </Button>
          );
        })}
      </div>

      <div className={styles.filter__status} aria-live="polite">
        <p className={styles["filter__status-count"]}>
          Showing {shownCount} of {totalCount} skills
        </p>
        <p className={styles["filter__status-hint"]}>Filter by category</p>
      </div>
    </div>
  );
}
