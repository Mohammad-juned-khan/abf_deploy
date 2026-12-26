import React from "react";
import { Link } from "react-router-dom";
import {
  sidebarItemBase,
  sidebarItemHover,
  sidebarItemActive,
  sidebarIconContainer,
} from "./SidebarStyle";

export default function SidebarLink({ to, icon, label, isOpen, isActive }) {
  // Combine classes based on active state
  // If active, use sidebarItemActive + base
  // If not active, use sidebarItemHover + base
  // Note: sidebarItemBase already has layout/transition styles.
  // text-[#2DAFE6]
  const activeClass = isActive
    ? "text-[#2DAFE6] bg-[#E5F2FD] font-semibold"
    : "text-[#212121] hover:bg-[#2DAFE61A] hover:text-[#2DAFE6]";

  return (
    <Link
      to={to}
      className={`group ${sidebarItemBase} ${activeClass} ${!isOpen ? "justify-center" : ""}`}
      title={!isOpen ? label : ""}
    >
      {/* Icon Wrapper to ensure consistent size/alignment if needed, though raw icon is usually fine if consistent */}
      <div className={sidebarIconContainer}>{icon}</div>

      {isOpen && (
        <span
          className="font-urbanist font-medium capitalize leading-[1.5] tracking-normal truncate block w-full text-left
           text-[0.85rem] sm:text-[0.9rem] md:text-[0.95rem] lg:text-[1rem] text-[#212121] font-semibold   "
        >
          {label}
        </span>
      )}
    </Link>
  );
}
