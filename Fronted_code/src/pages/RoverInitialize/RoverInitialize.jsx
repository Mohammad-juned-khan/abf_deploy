import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";

import PageHeader from "../../components/PageHeader";
import ShiftInfo from "../../components/ShiftInfo";

import RoverInitializeModal from "./RoverInitializeModal";
import RoverInitializeEditModal from "./RoverInitializeEditModal";

import {
  fetchRoverInitiations,
  closeRoverInitiate,
  fetchSectionMaster,
  fetchShiftMaster,
} from "../../features/roverInitiate/roverInitiateSlice";
import RoverInitializeTable from "./RoverInitializeTable";

import TableSearch from "../../common/Table/TableSearch";

const TRANSFER_URL =
  import.meta.env.VITE_TRANSFER_URL ||
  `http://${window.location.hostname}:8501`;

function RoverInitialize({ isSidebarOpen }) {
  const dispatch = useDispatch();

  const [openModal, setOpenModal] = useState(false);
  const [openEditModal, setOpenEditModal] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);

  // add search

  const [globalFilter, setGlobalFilter] = useState("");

  const { initiations, loading } = useSelector((state) => state.roverInitiate);

  const sidebarWidthOpen = "5rem";
  const sidebarWidthClosed = "1rem";

  /* ============================
     FETCH DATA ON LOAD
  ============================ */
  useEffect(() => {
    dispatch(fetchRoverInitiations());
    dispatch(fetchSectionMaster());
    dispatch(fetchShiftMaster());
  }, [dispatch]);

  /* ============================
     CLOSE INITIATE
  ============================ */
  const [closingId, setClosingId] = useState(null);
  // Rows whose last Close found no data (remembered in this browser)
  const [onHold, setOnHold] = useState(() =>
    JSON.parse(localStorage.getItem("roverOnHold") || "[]"),
  );

  const markOnHold = (id, held) =>
    setOnHold((current) => {
      const next = current.filter((x) => x !== id);
      if (held) next.push(id);
      localStorage.setItem("roverOnHold", JSON.stringify(next));
      return next;
    });

  const handleClose = async (initiation_id) => {
    if (closingId) return;
    setClosingId(initiation_id);
    try {
      const result = await dispatch(closeRoverInitiate(initiation_id)).unwrap();
      markOnHold(initiation_id, Boolean(result.on_hold));
      if (result.on_hold) toast.warning(result.message);
      else toast.success(result.message);
    } catch (error) {
      toast.error(String(error));
    } finally {
      setClosingId(null);
      dispatch(fetchRoverInitiations());
    }
  };

  return (
    <div
      className="relative flex flex-col  transition-all duration-300 font-urbanist"
      style={{
        minHeight: "100vh",
        width: isSidebarOpen
          ? `calc(100% - ${sidebarWidthOpen})`
          : `calc(100% - ${sidebarWidthClosed})`,
        marginLeft: isSidebarOpen ? sidebarWidthOpen : sidebarWidthClosed,
        padding: "1.2rem 1.5rem",
      }}
    >
      {/* ===== PAGE HEADER ===== */}
      <PageHeader mainTitle="Analytics" subTitle="Rover Initialize" />

      {/* ===== SHIFT INFO ===== */}
      <ShiftInfo />

      {/* ===== INITIATE BUTTON ===== */}
      <div className="flex justify-between mb-3 mt-7 font-urbanist">
        <div className="flex mb-3 item-start">
          <TableSearch
            value={globalFilter}
            onChange={setGlobalFilter}
            placeholder="Search..."
          />
        </div>

        <div className="flex items-start gap-3">
        <button
          onClick={() => window.open(TRANSFER_URL, "_blank", "noopener")}
          className="bg-white text-[#27A5CC] border border-[#27A5CC]
            cursor-pointer h-[2.7rem] whitespace-nowrap
            flex items-center justify-center
            rounded-lg px-4 py-2
            font-medium shadow-sm hover:shadow-md
            transition-all active:scale-[0.98] font-urbanist"
        >
          Data Transfer
        </button>

        <button
          onClick={() => setOpenModal(true)}
          className="bg-[#27A5CC] text-white
            cursor-pointer
            w-full sm:w-[8rem] h-[2.7rem]
            flex items-center justify-center gap-2
            rounded-lg px-3 py-2
            font-medium shadow-sm hover:shadow-md
            transition-all active:scale-[0.98] font-urbanist"
        >
          Initialize Rover
        </button>
        </div>
      </div>

      {/* ===== TABLE ===== */}

      <RoverInitializeTable
        data={initiations}
        loading={loading}
        onEdit={(row) => {
          setSelectedRow(row);
          setOpenEditModal(true);
        }}
        globalFilter={globalFilter}
        setGlobalFilter={setGlobalFilter}
        onClose={handleClose}
        onHold={onHold}
        closingId={closingId}
      />

      {/* ===== CREATE MODAL ===== */}
      {openModal && (
        <RoverInitializeModal onClose={() => setOpenModal(false)} />
      )}

      {/* ===== EDIT MODAL ===== */}
      {openEditModal && (
        <RoverInitializeEditModal
          editData={selectedRow}
          onClose={() => {
            setOpenEditModal(false);
            setSelectedRow(null);
          }}
        />
      )}
    </div>
  );
}

export default RoverInitialize;
