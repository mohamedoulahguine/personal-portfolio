import {
  AUTHORS,
  DEFAULT_AUTHOR_ID,
  HERO_DATA,
  ROUTES,
  SOCIAL_LINKS,
  type Author,
  RouteId,
} from "@/data";

import {
  OPEN_GRAPH_IMAGE,
  SITE_ALTERNATE_NAMES,
  SITE_AUTHOR_NAME,
  SITE_DEFAULT_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
} from "./site";

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;

// --- SEO-only identity profiles for Person.sameAs ---
const PERSON_SAME_AS_PROFILES = [
  "https://youtube.com/@mohamedoulahguine",
  "https://codepen.io/mohamedoulahguine",
  "https://www.instagram.com/mohamedoulahguine/",
  "https://stackoverflow.com/users/31608766/mohamedoulahguine",
  "https://www.upwork.com/freelancers/~0129209dafb072bea8",
  "https://www.facebook.com/mohamedoulahguine/",
  "https://dribbble.com/mohamedoulahguine",
  "https://leetcode.com/u/mohamedoulahguine_/",
] as const;

// ---- helpers ----
function toAbsoluteUrl(pathOrUrl: string): string {
  if (pathOrUrl.startsWith("http")) {
    return pathOrUrl;
  }

  return `${SITE_URL}${pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`}`;
}

function routeUrl(routeId: RouteId): string {
  return toAbsoluteUrl(ROUTES[routeId].href);
}

function getPersonSameAs(): string[] {
  return [
    ...new Set([
      ...SOCIAL_LINKS.filter((link) => link.external).map((link) => link.href),
      ...PERSON_SAME_AS_PROFILES,
    ]),
  ];
}

// ---- person (site owner) ----
interface PersonJsonLdInput {
  name: string;
  jobTitle: string;
  location: string;
  techStack: string[];
  sameAs: string[];
  nationality?: string;
}

export function getPersonJsonLd({
  name,
  jobTitle,
  location,
  techStack,
  sameAs,
  nationality,
  image,
}: PersonJsonLdInput & { image?: string }) {
  const [locality, country] = location.split(",").map((part) => part.trim());

  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": PERSON_ID,
    name,
    jobTitle,
    url: SITE_URL,
    mainEntityOfPage: SITE_URL,
    image: toAbsoluteUrl(image ?? OPEN_GRAPH_IMAGE.url),
    sameAs,
    address: {
      "@type": "PostalAddress",
      ...(locality ? { addressLocality: locality } : {}),
      ...(country ? { addressCountry: country } : {}),
    },
    ...(nationality
      ? { nationality: { "@type": "Country", name: nationality } }
      : {}),
    knowsAbout: techStack,
  };
}

// ---- site owner ----
export function getSiteOwnerJsonLd() {
  const { profileInfo } = HERO_DATA;
  const owner = AUTHORS[DEFAULT_AUTHOR_ID];

  return getPersonJsonLd({
    name: profileInfo.name,
    jobTitle: profileInfo.role,
    location: profileInfo.location,
    techStack: profileInfo.techStack,
    nationality: profileInfo.origin,
    sameAs: getPersonSameAs(),
    image: owner.avatar.src,
  });
}

// ---- website ----
export function getWebSiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: SITE_NAME,
    alternateName: [...SITE_ALTERNATE_NAMES],
    url: SITE_URL,
    description: SITE_DEFAULT_DESCRIPTION,
    inLanguage: "en-US",
    author: { "@id": PERSON_ID },
  };
}

// ---- author reference ----
function getAuthorSchema(author: Author) {
  if (author.id === DEFAULT_AUTHOR_ID) {
    return { "@id": PERSON_ID };
  }

  return {
    "@type": "Person",
    "@id": `${SITE_URL}/#person-${author.id}`,
    name: author.name,
    jobTitle: author.role,
    image: toAbsoluteUrl(author.avatar.src),
    sameAs: author.socials
      .filter((social) => social.external)
      .map((social) => social.href),
  };
}

// ---- blog posting ----
interface BlogPostingJsonLdInput {
  slug: string;
  title: string;
  description: string;
  datePublished: string;
  dateModified?: string;
  author: Author;
  image?: string;
  wordCount?: number;
  keywords?: string[];
}

export function getBlogPostingJsonLd({
  slug,
  title,
  description,
  datePublished,
  dateModified,
  author,
  image,
  wordCount,
  keywords,
}: BlogPostingJsonLdInput) {
  const url = `${SITE_URL}${ROUTES.blog.href}/${slug}`;

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    isPartOf: { "@id": WEBSITE_ID },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    headline: title,
    description,
    url,
    inLanguage: "en-US",
    datePublished,
    dateModified: dateModified ?? datePublished,
    image: toAbsoluteUrl(image ?? OPEN_GRAPH_IMAGE.url),
    author: getAuthorSchema(author),
    publisher: { "@id": PERSON_ID },
    ...(typeof wordCount === "number" ? { wordCount } : {}),
    ...(keywords && keywords.length > 0
      ? { keywords: keywords.join(", ") }
      : {}),
  };
}

// ---- breadcrumb list ----
interface BreadcrumbItem {
  name: string;
  url?: string;
}

export function getBreadcrumbListJsonLd(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      ...(item.url ? { item: toAbsoluteUrl(item.url) } : {}),
    })),
  };
}

// ---- breadcrumb (route-aware) ----
export function getRouteBreadcrumbJsonLd(
  routeId: RouteId,
  currentPage?: string,
) {
  const isRouteRoot = !currentPage;

  const items: BreadcrumbItem[] = [
    { name: ROUTES.home.label, url: ROUTES.home.href },
    {
      name: ROUTES[routeId].label,
      ...(isRouteRoot ? {} : { url: ROUTES[routeId].href }),
    },
  ];

  if (currentPage) {
    items.push({ name: currentPage });
  }

  return getBreadcrumbListJsonLd(items);
}

// ---- profile page ----
export function getProfilePageJsonLd(routeId: RouteId) {
  const url = routeUrl(routeId);

  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${url}#page`,
    url,
    isPartOf: { "@id": WEBSITE_ID },
    mainEntity: {
      "@type": "Person",
      "@id": PERSON_ID,
      name: SITE_AUTHOR_NAME,
    },
  };
}

// ---- contact page ----
export function getContactPageJsonLd(routeId: RouteId) {
  const url = routeUrl(routeId);
  const emailLink = SOCIAL_LINKS.find((link) => link.id === "email");
  const email = emailLink?.href.replace(/^mailto:/, "");

  return {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    "@id": `${url}#page`,
    url,
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": PERSON_ID },
    ...(email
      ? {
          mainEntity: {
            "@type": "Person",
            "@id": PERSON_ID,
            name: SITE_AUTHOR_NAME,
            contactPoint: {
              "@type": "ContactPoint",
              contactType: "personal",
              email,
              availableLanguage: ["English", "Arabic", "French"],
            },
          },
        }
      : {}),
  };
}

// ---- collection page (generic) ----
interface CollectionItem {
  name: string;
  url?: string;
  description?: string;
}

interface CollectionPageJsonLdInput {
  routeId: RouteId;
  name: string;
  description?: string;
  items: CollectionItem[];
  itemType?: string;
  pageType?: "CollectionPage" | "Blog";
}

export function getCollectionPageJsonLd({
  routeId,
  name,
  description,
  items,
  itemType = "Thing",
  pageType = "CollectionPage",
}: CollectionPageJsonLdInput) {
  const url = routeUrl(routeId);

  return {
    "@context": "https://schema.org",
    "@type": pageType,
    "@id": `${url}#page`,
    url,
    name,
    ...(description ? { description } : {}),
    isPartOf: { "@id": WEBSITE_ID },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": itemType,
          name: item.name,
          ...(item.url ? { url: toAbsoluteUrl(item.url) } : {}),
          ...(item.description ? { description: item.description } : {}),
        },
      })),
    },
  };
}
