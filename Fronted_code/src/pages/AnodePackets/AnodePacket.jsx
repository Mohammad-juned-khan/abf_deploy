import { useEffect, useState } from "react";

import {
  AnodePacketData,
  AnodePacketStatus,
} from "../../Services/AnodeService/anodePacketService";

import AnodePacketModal from "./AnodePacketModal";
import AnodeTable from "./AnodeTable";

import {
  AnodePacketIcon,
  CompletedIcon,
  ErrorIcon,
  ProcessingIcon,
} from "../../assets/icons/AnodeIcons";

import PageHeader from "../../components/PageHeader";
import ShiftInfo from "../../components/ShiftInfo";

// TabelSearch

import TableSearch from "../../common/Table/TableSearch";

function AnodePacket({ isSidebarOpen }) {
  /* ================= STATE ================= */
  const [inspections, setInspections] = useState([]);
  const [statusData, setStatusData] = useState([]);

  //  MODAL STATE (THIS WAS MISSING)
  const [editRow, setEditRow] = useState(null);
  const [isEditOpen, setIsEditOpen] = useState(false);

  // add search

  const [globalFilter, setGlobalFilter] = useState("");

  /* ================= FETCH TABLE DATA ================= */
  const fetchAnodePackedData = async () => {
    try {
      const response = await AnodePacketData();
      setInspections(response || []);
    } catch (err) {
      console.log("Error while fetching anode packet data", err);
    }
  };

  useEffect(() => {
    fetchAnodePackedData();
  }, []);

  /* ================= FETCH STATUS ================= */
  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await AnodePacketStatus();

        const formatted = [
          {
            id: 1,
            label: "Total Packets",
            value: res.data.total_packets,
            icon: <AnodePacketIcon />,
          },
          {
            id: 2,
            label: "Completed",
            value: res.data.total_completed,
            icon: <CompletedIcon />,
          },
          {
            id: 3,
            label: "In Progress",
            value: res.data.total_processing,
            icon: <ProcessingIcon />,
          },
          {
            id: 4,
            label: "Errors",
            value: res.data.total_error,
            icon: <ErrorIcon />,
          },
        ];

        setStatusData(formatted);
      } catch (err) {
        console.error("Error fetching status:", err);
      }
    };

    fetchStatus();
  }, []);

  /* ================= EDIT HANDLER ================= */
  const handleEdit = (row) => {
    //  VERY IMPORTANT: use raw backend data
    setEditRow(row);

    setIsEditOpen(true);
  };

  /* ================= LAYOUT ================= */
  const sidebarWidthOpen = "5rem";
  const sidebarWidthClosed = "1rem";

  return (
    <div
      className="relative flex flex-col transition-all duration-300 ease-in-out overflow-hidden font-urbanist"
      style={{
        height: "100vh",
        width: isSidebarOpen
          ? `calc(100% - ${sidebarWidthOpen})`
          : `calc(100% - ${sidebarWidthClosed})`,
        marginLeft: isSidebarOpen ? sidebarWidthOpen : sidebarWidthClosed,
        padding: "1.2rem 1.5rem",
      }}
    >
      {/* ===== HEADER ===== */}
      {/* <PageHeader mainTitle="Anode Packet" /> */}
      <PageHeader mainTitle="Anode" subTitle="Anode Packet" />
      <ShiftInfo />

      {/* ===== TABLE ===== */}
      <div className="w-full mt-[2rem] flex-1 ">
        <div className="flex item-center mb-3">
          <TableSearch
            value={globalFilter}
            onChange={setGlobalFilter}
            placeholder="Search..."
          />
        </div>
        <div className="w-full h-full overflow-x-auto overflow-y-auto">
          <AnodeTable
            data={inspections}
            onEdit={handleEdit}
            onDelete={(row) => console.log("DELETE TODO", row)}
            //  PASS SEARCH STATE
            globalFilter={globalFilter}
            setGlobalFilter={setGlobalFilter}
          />
        </div>
      </div>

      {/* ===== EDIT MODAL ===== */}
      <AnodePacketModal
        isOpen={isEditOpen}
        initialData={editRow}
        onClose={() => {
          setIsEditOpen(false);
          setEditRow(null);
        }}
        onSubmit={async (payload) => {
          console.log("UPDATE PAYLOAD", payload);

          //  CALL UPDATE API HERE
          // await updateAnodePacket(payload);

          setIsEditOpen(false);
          setEditRow(null);

          // 🔁 REFRESH TABLE
          fetchAnodePackedData();
        }}
      />
    </div>
  );
}

export default AnodePacket;
