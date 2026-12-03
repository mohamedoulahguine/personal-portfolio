import type { KeyboardEvent } from "react";
import { Button, Modal } from "@/components";
import {
  getProjectsBySkillId,
  SKILL_CATEGORY_LABELS,
  SKILL_USAGE_LABELS,
  type Skill,
  type SkillCategory,
} from "@/data";
import ProjectsGrid from "../../ProjectsGrid/ProjectsGrid";

import styles from "./SkillModal.module.scss";

const SKILL_MODAL_MAX_PROJECTS = 2;

// ---- interface ----
interface SkillModalProps {
  skill: Skill;
  skills: Skill[];
  layoutId?: string;
  onNavigate: (skillId: Skill["id"]) => void;
}

// ---- get adjacent skills ----
function getAdjacentSkills(skills: Skill[], skillId: Skill["id"]) {
  const index = skills.findIndex((item) => item.id === skillId);
  const safeIndex = index === -1 ? 0 : index;
  const previousSkill = skills[(safeIndex - 1 + skills.length) % skills.length];
  const nextSkill = skills[(safeIndex + 1) % skills.length];

  return { previousSkill, nextSkill };
}

// ---- to title case label ----
function toTitleCaseLabel(category: SkillCategory): string {
  const label = SKILL_CATEGORY_LABELS[category];
  return label.charAt(0) + label.slice(1).toLowerCase();
}

// ---- format project count ----
function formatProjectCount(count: number): string {
  return count === 1 ? "1 project" : `${count} projects`;
}

// ---- editable focus target ----
function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;

  const tagName = target.tagName;
  if (tagName === "INPUT" || tagName === "TEXTAREA" || tagName === "SELECT") {
    return true;
  }

  return target.isContentEditable;
}

export default function SkillModal({
  skill,
  skills,
  layoutId,
  onNavigate,
}: SkillModalProps) {
  const SkillIcon = skill.icon;
  const matchingProjects = getProjectsBySkillId(skill.id);
  const relatedProjects = matchingProjects.slice(0, SKILL_MODAL_MAX_PROJECTS);
  const canNavigate = skills.length > 1;
  const { previousSkill, nextSkill } = getAdjacentSkills(skills, skill.id);

  // ---- keyboard navigation ----
  const handleKeyDownCapture = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!canNavigate || isEditableTarget(event.target)) return;

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      onNavigate(previousSkill.id);
      return;
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      onNavigate(nextSkill.id);
    }
  };

  // ---- info cells ----
  const infoCells = [
    {
      label: "Category",
      value: toTitleCaseLabel(skill.category),
    },
    {
      label: "Usage",
      value: SKILL_USAGE_LABELS[skill.usage],
    },
    {
      label: "Used in",
      value: formatProjectCount(matchingProjects.length),
    },
  ] as const;

  // ---- navigation items ----
  const navigationItems = [
    {
      key: "previous",
      label: "← Previous",
      ariaLabel: `Previous skill: ${previousSkill.name}`,
      skill: previousSkill,
    },
    {
      key: "next",
      label: "Next →",
      ariaLabel: `Next skill: ${nextSkill.name}`,
      skill: nextSkill,
    },
  ] as const;

  return (
    <Modal
      size="lg"
      layoutId={layoutId}
      icon={<SkillIcon aria-hidden="true" />}
      iconColor={skill.color}
      title={skill.name}
      description={skill.description}
      className={styles.skillModal__dialog}
      overlayClassName={styles.skillModal__overlay}
      headerClassName={styles.skillModal__header}
      bodyClassName={styles.skillModal__body}
      closeButtonClassName={styles.skillModal__header__close}
    >
      <div
        className={styles.skillModal__root}
        tabIndex={-1}
        onKeyDownCapture={handleKeyDownCapture}
      >
        <div className={styles.skillModal__content}>
          {/* skill details */}
          <section
            className={styles.skillModal__info}
            role="group"
            aria-label="Skill details"
          >
            {infoCells.map((cell) => (
              <div key={cell.label} className={styles.skillModal__info__cell}>
                <p className={styles.skillModal__info__label}>{cell.label}</p>
                <p className={styles.skillModal__info__value}>{cell.value}</p>
              </div>
            ))}
          </section>

          {/* overview (how I use it) */}
          {skill.overview ? (
            <section className={styles.skillModal__overview}>
              <p className={styles.skillModal__overview__label}>How I use it</p>
              <p className={styles.skillModal__overview__text}>
                {skill.overview}
              </p>
            </section>
          ) : null}

          {/* related projects section */}
          {relatedProjects.length > 0 ? (
            <section
              className={styles.skillModal__related}
              aria-label="Related projects"
            >
              {/* related projects header */}
              <header className={styles.skillModal__related__header}>
                <h3 className={styles.skillModal__related__heading}>
                  Related projects
                </h3>
              </header>

              {/* related projects grid */}
              <ProjectsGrid
                projects={relatedProjects}
                className={styles.skillModal__related__project__card}
              />
            </section>
          ) : null}
        </div>

        {/* skill navigation footer */}
        {canNavigate ? (
          <nav
            className={styles.skillModal__navigation}
            aria-label="Skill navigation"
          >
            {navigationItems.map((item) => (
              <Button
                key={item.key}
                variant="plain"
                fullWidth
                className={styles.skillModal__navigation__button}
                aria-label={item.ariaLabel}
                onPress={() => onNavigate(item.skill.id)}
              >
                <span className={styles.skillModal__navigation__label}>
                  {item.label}
                </span>
                <span className={styles.skillModal__navigation__name}>
                  {item.skill.name}
                </span>
              </Button>
            ))}
          </nav>
        ) : null}
      </div>
    </Modal>
  );
}
