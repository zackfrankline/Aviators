import { ReactNode } from "react";
import { HiOutlineHome } from "react-icons/hi2";
import { MdOutlineLibraryBooks } from "react-icons/md";
import { CgProfile, CgNotes } from "react-icons/cg";
import { VscGraph } from "react-icons/vsc";
import { SlUserFollowing } from "react-icons/sl";

export type UserRole = "ROLE_ADMIN" | "ROLE_AUDIENCE" | undefined;

export interface NavigationItem {
  id: string;
  label: string;
  route: string;
  icon: ReactNode;
  allowedRoles: UserRole[];
}

export const sideNavigationConfig: NavigationItem[] = [
  {
    id: "home",
    label: "Home",
    route: "/",
    icon: <HiOutlineHome size={24} />,
    allowedRoles: ["ROLE_ADMIN", "ROLE_AUDIENCE"],
  },
  {
    id: "library",
    label: "Library",
    route: "/me/library",
    icon: <MdOutlineLibraryBooks size={24} />,
    allowedRoles: ["ROLE_ADMIN"],
  },
  {
    id: "profile",
    label: "Profile",
    route: "/profile",
    icon: <CgProfile size={24} />,
    allowedRoles: ["ROLE_ADMIN", "ROLE_AUDIENCE"],
  },
  {
    id: "articles",
    label: "Articles",
    route: "/me/articles",
    icon: <CgNotes size={24} />,
    allowedRoles: ["ROLE_ADMIN"],
  },
  {
    id: "stats",
    label: "Stats",
    route: "/me/stats",
    icon: <VscGraph size={24} />,
    allowedRoles: ["ROLE_ADMIN"],
  },
  {
    id: "following",
    label: "Following",
    route: "/me/following",
    icon: <SlUserFollowing size={24} />,
    allowedRoles: ["ROLE_ADMIN"],
  },
];