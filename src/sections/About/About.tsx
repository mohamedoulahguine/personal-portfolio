import { HeaderSection } from "@/components";
import { ABOUT_SECTION_DATA } from "@/data";

import styles from "./About.module.scss";

// ---- about ----
export default function About() {
  const {
    headingId,
    headerSection: { id, title },
    roleLabel,
    experienceValue,
    experienceCaption,
    intro,
    focusLabel,
    focusPoints,
  } = ABOUT_SECTION_DATA;

  return (
    <section className={styles.about} id={id} aria-labelledby={headingId}>
      <div className={styles.about__container}>
        <HeaderSection title={title} id={headingId} />

        <div className={styles.about__intro}>
          <div className={styles.about__stat}>
            <p className={styles["about__stat-label"]}>{roleLabel}</p>
            <div className={styles["about__stat-body"]}>
              <p className={styles["about__stat-value"]}>{experienceValue}</p>
              <p className={styles["about__stat-caption"]}>
                {experienceCaption}
              </p>
            </div>
          </div>

          <p className={styles.about__bio}>{intro}</p>
        </div>

        <p className={styles["about__focus-label"]}>{focusLabel}</p>

        <ul className={styles.about__points}>
          {focusPoints.map((point) => (
            <li key={point.id} className={styles.about__point}>
              <span className={styles["about__point-tag"]} aria-hidden="true">
                {point.tag}
              </span>
              <div className={styles["about__point-copy"]}>
                <h3 className={styles["about__point-title"]}>{point.title}</h3>
                <p className={styles["about__point-description"]}>
                  {point.description}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
