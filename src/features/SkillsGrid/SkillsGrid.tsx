"use client";

import { LayoutGroup, MotionConfig, motion } from "motion/react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  startTransition,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Button, DialogTrigger } from "@/components";
import {
  getSkillFilterCounts,
  isSkillCategory,
  SKILLS_PAGE_DATA,
  SKILLS_SECTION_DATA,
  type Skill,
  type SkillCategory,
  type SkillFilterOption,
} from "@/data";
import SkillFilter from "./SkillFilter/SkillFilter";
import SkillItem from "./SkillItem/SkillItem";
import SkillModal from "./SkillModal/SkillModal";

import styles from "./SkillsGrid.module.scss";

// ---- types ----
type SkillsGridVariant = "primary" | "all";

interface SkillsGridProps {
  variant?: SkillsGridVariant;
}

interface SkillGridItemProps {
  skill: Skill;
  variant: SkillsGridVariant;
  navigableSkills: Skill[];
  isDisabled?: boolean;
}

interface OrderedSkill {
  skill: Skill;
  isDisabled: boolean;
}

interface SkillsGridViewProps {
  items: OrderedSkill[];
  variant: SkillsGridVariant;
  animateLayout?: boolean;
}

// ---- data ----
const { primarySkills } = SKILLS_SECTION_DATA;
const { skills: skillsData } = SKILLS_PAGE_DATA;
const SKILL_FILTER_STORAGE_KEY = "skills-filter";

// ---- filter layout transition ----
const FILTER_LAYOUT_TRANSITION = {
  type: "spring",
  stiffness: 350,
  damping: 30,
} as const;

// ---- helper functions ----
function parseFilterParam(value: string | null): SkillFilterOption["id"] {
  if (!value) return "all";
  return isSkillCategory(value) ? value : "all";
}

function readStoredFilter(): SkillFilterOption["id"] | null {
  try {
    return parseFilterParam(
      window.localStorage.getItem(SKILL_FILTER_STORAGE_KEY),
    );
  } catch {
    return null;
  }
}

function writeStoredFilter(id: SkillFilterOption["id"]) {
  try {
    window.localStorage.setItem(SKILL_FILTER_STORAGE_KEY, id);
  } catch {
    // Storage can be unavailable (private mode, blocked cookies). Ignore.
  }
}

function orderSkillsForFilter(
  skills: Skill[],
  category: SkillCategory | null,
): OrderedSkill[] {
  const items = skills.map((skill) => ({
    skill,
    isDisabled: category !== null && skill.category !== category,
  }));

  return [
    ...items.filter((item) => !item.isDisabled),
    ...items.filter((item) => item.isDisabled),
  ];
}

// ---- static ordered lists ----
const primarySkillItems = orderSkillsForFilter(primarySkills, null);
const allSkillItems = orderSkillsForFilter(skillsData, null);

// ---- components: skill card + modal ----
function SkillGridItem({
  skill,
  variant,
  navigableSkills,
  isDisabled = false,
}: SkillGridItemProps) {
  const layoutId = `skill-${variant}-${skill.id}`;
  const [viewedSkillId, setViewedSkillId] = useState(skill.id);
  const viewedSkill =
    navigableSkills.find((item) => item.id === viewedSkillId) ?? skill;

  return (
    <DialogTrigger
      onOpenChange={(isOpen) => {
        if (isOpen) setViewedSkillId(skill.id);
      }}
    >
      <Button
        variant="plain"
        layoutId={layoutId}
        className={styles.skills__item__content}
        aria-label={
          isDisabled
            ? `${skill.name} (not in the selected category)`
            : `View ${skill.name} details`
        }
        isDisabled={isDisabled}
      >
        <SkillItem skill={skill} layoutId={layoutId} />
      </Button>

      {isDisabled ? null : (
        <SkillModal
          skill={viewedSkill}
          skills={navigableSkills}
          layoutId={layoutId}
          onNavigate={setViewedSkillId}
        />
      )}
    </DialogTrigger>
  );
}

// ---- components: skills grid list ----
function SkillsGridView({
  items,
  variant,
  animateLayout = false,
}: SkillsGridViewProps) {
  const navigableSkills = items
    .filter((item) => !item.isDisabled)
    .map((item) => item.skill);

  return (
    <ul className={styles.skills__grid}>
      {items.map(({ skill, isDisabled }) => (
        <motion.li
          key={skill.id}
          layout={animateLayout}
          className={styles.skills__item}
          data-disabled={isDisabled || undefined}
          transition={animateLayout ? FILTER_LAYOUT_TRANSITION : undefined}
        >
          <SkillGridItem
            skill={skill}
            variant={variant}
            navigableSkills={navigableSkills}
            isDisabled={isDisabled}
          />
        </motion.li>
      ))}
    </ul>
  );
}

// ---- components: filtered skills page grid ----
function SkillsGridFiltered() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const filterParam = searchParams.get("filter");
  const activeFilter = parseFilterParam(filterParam);
  const activeCategory: SkillCategory | null =
    activeFilter === "all" ? null : activeFilter;

  const orderedSkills = orderSkillsForFilter(skillsData, activeCategory);
  const matchedCount = orderedSkills.filter((item) => !item.isDisabled).length;
  const counts = getSkillFilterCounts(skillsData);

  const setFilter = useCallback(
    (id: SkillFilterOption["id"]) => {
      writeStoredFilter(id);

      const params = new URLSearchParams(searchParams.toString());

      if (id === "all") {
        params.delete("filter");
      } else {
        params.set("filter", id);
      }

      const query = params.toString();

      startTransition(() => {
        router.replace(query ? `${pathname}?${query}` : pathname, {
          scroll: false,
        });
      });
    },
    [pathname, router, searchParams],
  );

  const didRestore = useRef(false);

  useEffect(() => {
    if (didRestore.current) return;
    didRestore.current = true;

    if (filterParam !== null) return;

    const storedFilter = readStoredFilter();
    if (storedFilter && storedFilter !== "all") setFilter(storedFilter);
  }, [filterParam, setFilter]);

  return (
    <>
      <SkillFilter
        activeId={activeFilter}
        counts={counts}
        shownCount={matchedCount}
        totalCount={skillsData.length}
        onChange={setFilter}
      />

      <LayoutGroup>
        <SkillsGridView items={orderedSkills} variant="all" animateLayout />
      </LayoutGroup>
    </>
  );
}

// ---- main component ----
export default function SkillsGrid({ variant = "all" }: SkillsGridProps) {
  return (
    <MotionConfig reducedMotion="user">
      <>
        {variant === "primary" ? (
          <SkillsGridView items={primarySkillItems} variant="primary" />
        ) : (
          <Suspense
            fallback={<SkillsGridView items={allSkillItems} variant="all" />}
          >
            <SkillsGridFiltered />
          </Suspense>
        )}
      </>
    </MotionConfig>
  );
}
