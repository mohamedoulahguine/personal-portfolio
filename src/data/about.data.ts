import { experienceYears, OG_IMAGES } from "@/lib";

export interface AboutFocusPoint {
  id: string;
  tag: string;
  title: string;
  description: string;
}

export const ABOUT_SECTION_DATA = {
  headingId: "about-heading",
  headerSection: {
    id: "about",
    title: "About Me",
  },
  roleLabel: "Software developer",
  experienceValue: `${experienceYears}+`,
  experienceCaption: "years building for the web, mostly on the frontend.",
  intro:
    "I enjoy the balance between creativity and problem-solving in frontend development. From figuring out how things should work to getting the smallest details right, I find the process of bringing ideas to life genuinely rewarding",
  focusLabel: "What I pay attention to",
  focusPoints: [
    {
      id: "small-details",
      tag: "01",
      title: "Maintainable systems",
      description:
        "Building well-structured applications that are easier to understand, test, and extend.",
    },
    {
      id: "thoughtful-interfaces",
      tag: "02",
      title: "Performance & accessibility",
      description:
        "Creating responsive, accessible experiences that work reliably across devices.",
    },
    {
      id: "easier-products",
      tag: "03",
      title: "Thoughtful engineering",
      description:
        "Making informed decisions, solving complex problems, and choosing the right approach.",
    },
  ] satisfies AboutFocusPoint[],
};

// ---- metadata ----
export const ABOUT_METADATA = {
  title: "About Me",
  description:
    "From taking computers apart as a kid to building software today. A little story about how I got into programming, frontend development, and Software Engineering.",
  image: OG_IMAGES.about,
};

export const ABOUT_PAGE_HEADER = {
  title: "About Me",
  description:
    "A little about how I found programming, what I care about, and where I'm headed.",
};
