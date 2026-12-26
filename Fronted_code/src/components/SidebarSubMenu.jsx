import React from "react";
import { Link } from "react-router-dom";
import { MenuDownArrow, MenuRightArrow } from "../assets/icons/SidebarIcons";
import CornerIcon from "../assets/icons/SidebarCornerStructure";
import {
  sidebarItemBase,
  sidebarItemActive,
  sidebarItemHover,
  sidebarItemAlignment,
  sidebarIconContainer,
} from "./SidebarStyle";

export default function SidebarSubMenu({
  label,
  icon,
  isOpen, // Is the dropdown open?
  setIsOpen, // Function to toggle dropdown
  isSidebarOpen, // Is the main sidebar expanded?
  items, // Array of { to, label, icon?, active? }
  isActiveParent, // Optional: highlight parent if child active (can differ by design)
}) {
  return (
    // bg-[#EAF7FD]
    <div
      className={`${isOpen ? "bg-[#EAF7FD]" : "bg-transparent"} rounded-[6px]`}
    >
      <button
        onClick={setIsOpen}
        className={`flex items-center w-full p-2 rounded-lg transition-all duration-300 ease-in-out font-urbanist
        ${isOpen ? "bg-[#EAF7FD]" : "bg-transparent"}
        ${isSidebarOpen ? "justify-between" : "justify-center"}
        `}
        title={!isSidebarOpen ? label : ""}
      >
        <div className="flex items-center gap-3">
          {/* Main Icon */}
          <div className={sidebarIconContainer}>{icon}</div>

          {/* text-[0.95rem] font-semibold truncate text-[#212121] */}
          {isSidebarOpen && (
            <span className="font-urbanist font-medium capitalize leading-[1.5] tracking-normal truncate block w-full text-left
             text-[0.85rem] sm:text-[0.9rem] md:text-[0.95rem] lg:text-[1rem] text-[#212121] font-semibold  ">
              {label}
            </span>
          )}
        </div>

        {isSidebarOpen && (
          <span className="text-[#212121] font-semibold text-[20px] ml-2 flex items-center justify-center">
            {isOpen ? <MenuDownArrow /> : <MenuRightArrow />}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          className={`relative space-y-1.5 font-medium overflow-visible transition-all duration-300   ${
            isSidebarOpen
              ? "ml-3 pl-5 text-[0.9rem]"
              : "ml-8 pl-2 text-[0.75rem]"
          }`}
        >
          {/* Connector Line (CornerIcon) - Visual tree structure */}
          <div
            className={`absolute transition-all duration-300 pointer-events-none ${
              isSidebarOpen
                ? "-left-[-5px] top-[4px] opacity-100" // Adjusted for general case
                : "-left-[4px] -top-[1px] opacity-90"
            }`}
          >
            <CornerIcon
              itemsCount={items.length}
              isCollapsed={!isSidebarOpen}
            />
          </div>

          {/* dropdown ka under ke sub menu (items ) */}
          {items.map((item, index) => {
            // Determine active state for this specific item
            // The item object should have an 'active' boolean property calculated by parent
            const isItemActive = item.active;

            return (
              <Link
                key={item.to + index}
                to={item.to}
                className={`${sidebarItemBase} font-urbanist 
                  ${isItemActive ? sidebarItemActive : sidebarItemHover}
                  ${sidebarItemAlignment(isSidebarOpen)}
                `}
                title={!isSidebarOpen ? item.label : ""}
              >
                {item.icon && (
                  <div className={sidebarIconContainer}>{item.icon}</div>
                )}
                {isSidebarOpen && (
                  <span className="truncate w-full text-left text-[#212121] font-urbanist font-semibold ">
                    {item.label}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
