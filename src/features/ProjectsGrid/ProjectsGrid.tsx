import type { CSSProperties } from "react";
import { GoArrowUpRight } from "react-icons/go";
import { Link } from "@/components";
import { ClassNameProps } from "@/types";
import {
  PROJECTS_PAGE_DATA,
  PROJECTS_SECTION_DATA,
  getProjectActions,
  type Project,
} from "@/data";

import styles from "./ProjectsGrid.module.scss";

type ProjectsGridVariant = "primary" | "all";

// ---- interfaces ----
interface ProjectsGridProps extends ClassNameProps {
  variant?: ProjectsGridVariant;
  projects?: Project[];
}

// ---- projects data ----
const { primaryProjects } = PROJECTS_SECTION_DATA;
const { projects: projectsData } = PROJECTS_PAGE_DATA;

// ---- project card ----
function ProjectCard({
  className,
  project,
  index,
}: {
  className?: string;
  project: Project;
  index: number;
}) {
  // ---- data ----
  const projectNumber = String(index + 1).padStart(2, "0");
  const actions = getProjectActions(project);
  const demoAction = actions.find((action) => action.id === "demo");
  const githubAction = actions.find((action) => action.id === "github");

  // ---- card actions ----
  const cardActions = [
    {
      key: "explore",
      href: project.details,
      label: "Explore",
      ariaLabel: `View more details for ${project.title}`,
      icon: <GoArrowUpRight aria-hidden="true" />,
      isDisabled: false,
      target: undefined as "_blank" | undefined,
      rel: undefined as string | undefined,
    },
    demoAction
      ? {
          key: "live",
          href: demoAction.href,
          label: "Live",
          ariaLabel: demoAction.label,
          icon: <demoAction.icon aria-hidden="true" />,
          isDisabled: demoAction.href === "/",
          target: demoAction.external ? ("_blank" as const) : undefined,
          rel: demoAction.external ? "noopener noreferrer" : undefined,
        }
      : null,
    githubAction
      ? {
          key: "code",
          href: githubAction.href,
          label: "Code",
          ariaLabel: githubAction.label,
          icon: <githubAction.icon aria-hidden="true" />,
          isDisabled: false,
          target: "_blank" as const,
          rel: "noopener noreferrer",
        }
      : null,
  ].filter((action) => action != null);

  return (
    <li
      className={[styles.projects__card, className].filter(Boolean).join(" ")}
      style={{ "--project-color": project.color } as CSSProperties}
    >
      {/* preview */}
      <figure className={styles["projects__card-preview"]}>
        <div className={styles["projects__card-stage"]}>
          {project.video ? (
            <video
              className={styles["projects__card-video"]}
              src={project.video}
              role="img"
              aria-label={`Preview of ${project.title}`}
              muted
              loop
              playsInline
              autoPlay
              preload="metadata"
            />
          ) : null}
        </div>
      </figure>

      {/* body */}
      <div className={styles["projects__card-body"]}>
        {/* header  */}
        <header className={styles["projects__card-meta"]}>
          <p className={styles["projects__card-meta-kind"]}>
            <span className={styles["projects__card-meta-number"]}>
              {projectNumber}
            </span>
            <span className={styles["projects__card-meta-category"]}>
              {project.category}
            </span>
          </p>
          <time
            className={styles["projects__card-meta-year"]}
            dateTime={project.year}
          >
            {project.year}
          </time>
        </header>

        {/* content */}
        <h3 className={styles["projects__card-title"]}>{project.title}</h3>
        <p className={styles["projects__card-description"]}>
          {project.description}
        </p>

        {/* tags */}
        <ul
          className={styles["projects__card-tags"]}
          aria-label="Technologies used"
        >
          {project.tagIds.slice(0, 4).map((tag) => (
            <li key={tag} className={styles["projects__card-tag"]}>
              {tag}
            </li>
          ))}
          {project.tagIds.length > 4 ? (
            <li
              className={styles["projects__card-tag"]}
              aria-label={`${project.tagIds.length - 4} more technologies`}
            >
              +{project.tagIds.length - 4}
            </li>
          ) : null}
        </ul>
      </div>

      {/* actions btns footer */}
      <div className={styles["projects__card-actions"]}>
        {cardActions.map((action) => (
          <Link
            key={action.key}
            href={action.href}
            variant="plain"
            fullWidth
            className={styles["projects__card-action"]}
            data-variant={action.key}
            label={action.label}
            icon={action.icon}
            iconPosition="right"
            isDisabled={action.isDisabled}
            target={action.target}
            rel={action.rel}
            aria-label={action.ariaLabel}
          />
        ))}
      </div>
    </li>
  );
}

// ---- projects grid ----
export default function ProjectsGrid({
  className,
  variant = "all",
  projects: projectsProp,
}: ProjectsGridProps) {
  const projects =
    projectsProp ?? (variant === "primary" ? primaryProjects : projectsData);

  return (
    <ul className={styles.projects}>
      {projects.map((project, index) => (
        <ProjectCard
          className={className}
          key={project.id}
          project={project}
          index={index}
        />
      ))}
    </ul>
  );
}
