import { useNavigate } from "react-router-dom";

import {
  AnodeDetailsIcon,
  AnodepacketIcon,
  FtaDataIcon,
  ManualDataEntryIcon,
  MasterDatabaseIcon,
  MenuRightArrow,
  RoverDataIcon,
  UserManagmentIcon,
  HealthReportIcon,
} from "../../assets/icons/SidebarIcons"; // adjust path if needed

import PageHeader from "../../components/PageHeader";

const MASTER_ITEMS = [
  {
    title: "Reports",

    path: "reports",
    icon: MasterDatabaseIcon,
    bg: "bg-blue-100",
    color: "text-blue-600",
  },
  {
    title: "Health Reports",

    path: "health",
    icon: HealthReportIcon,
    bg: "bg-indigo-100",
    color: "text-blue-600",
  },
  {
    title: "FTA Detected Defects",

    path: "fta",
    icon: FtaDataIcon,
    bg: "bg-purple-100",
    color: "text-purple-600",
  },

  //   {
  //   title: "Fluewall Replacement History ",

  //   path: "fluewallReplacementHistory",
  //   icon: FtaDataIcon,
  //   bg: "bg-purple-100",
  //   color: "text-purple-600",
  // },
  {
    title: "Rover Detected Defects",

    path: "rover",
    icon: RoverDataIcon,
    bg: "bg-indigo-100",
    color: "text-indigo-600",
  },
  {
    title: "User Management",

    path: "users",
    icon: UserManagmentIcon,
    bg: "bg-emerald-100",
    color: "text-emerald-600",
  },
  {
    title: "Manual Data Entry",

    path: "manual",
    icon: ManualDataEntryIcon,
    bg: "bg-orange-100",
    color: "text-orange-600",
  },

  {
    title: "Anode Details",

    path: "AnodeDetails",
    icon: AnodeDetailsIcon,
    bg: "bg-emerald-100",
    color: "text-emerald-600",
  },

  {
    title: "Anode Packet Details",
    path: "AnodePacket",
    icon: AnodepacketIcon,
    bg: "bg-orange-100",
    color: "text-orange-600",
  },
];

const MasterHome = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      {/* ===== HEADER ===== */}

      {/* ===== PAGE HEADER ===== */}
      <PageHeader mainTitle="Master Database" subTitle="" />

      {/* ===== LIST ===== */}
      <div className="space-y-4">
        {MASTER_ITEMS.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              onClick={() => navigate(item.path)}
              className="group bg-white rounded-xl border border-gray-200
              p-5 cursor-pointer transition-all
              hover:shadow-md hover:border-[#2DAFE6] "
            >
              <div className="flex items-center justify-between">
                {/* LEFT */}
                <div className="flex items-center gap-4">
                  <div
                    className={`w-12 h-12 flex items-center justify-center rounded-lg ${item.bg}`}
                  >
                    <span className={item.color}>
                      <Icon />
                    </span>
                  </div>

                  <div>
                    {/* <p className="font-medium text-[#212121] font-semibold">{item.title}</p> */}
                    <span
                      className="font-urbanist font-medium capitalize leading-[1.5] tracking-normal truncate block w-full text-left
           text-[0.85rem] sm:text-[0.9rem] md:text-[0.95rem] lg:text-[1rem] text-[#212121] font-semibold"
                    >
                      {item.title}
                    </span>
                    {/* <p className="text-sm text-gray-500">{item.description}</p> */}
                  </div>
                </div>

                {/* RIGHT ARROW */}
                <div className="text-gray-400 group-hover:text-gray-700 transition">
                  <MenuRightArrow />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MasterHome;
