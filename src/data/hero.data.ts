import { FiDownload } from "react-icons/fi";
import { FaCheckCircle, FaAt } from "react-icons/fa";
import { FiMapPin } from "react-icons/fi";

import profilePhotoSrc from "@/assets/images/profilePicture/profilePicture.png";

export const HERO_DATA = {
  profilePhotoSrc: profilePhotoSrc,
  connectIcon: FaAt,

  profileInfo: {
    name: "Mohamed Oulahguine",
    role: "Frontend Developer",
    techStack: ["React", "Next.js", "TypeScript"],
    location: "Istanbul, Türkiye",
    origin: "Morocco",
    badgeIcon: FaCheckCircle,
    locationIcon: FiMapPin,
  },

  resume: {
    downloadIcon: FiDownload,
    href: "/MOHAMED_OULAHGUINE_RESUME.pdf",
    fileName: "MOHAMED_OULAHGUINE_RESUME.pdf",
  },
};
