import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";

import { fetchAnodeDetailsServices } from "../../Services/AnodeService/anodePacketService";
import { updateAnodeDetails } from "../../features/anode/anodeSlice";

import PageHeader from "../../components/PageHeader";
import ShiftInfo from "../../components/ShiftInfo";

import AnodeDetailsModal from "./AnodeDetailsModal";
import AnodeDetailsTable from "./AnodeDetailsTable";

// Tabel search

import TableSearch from "../../common/Table/TableSearch";

function AnodeDetails({ isSidebarOpen }) {
  const dispatch = useDispatch();

  const [details, setDetails] = useState([]);
  const [editRow, setEditRow] = useState(null);

  // add search

  const [globalFilter, setGlobalFilter] = useState("");

  const fetchDetails = async () => {
    try {
      const res = await fetchAnodeDetailsServices();

      setDetails(res || []);
    } catch (err) {
      console.error("Error fetching anode details", err);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, []);

  const sidebarWidthOpen = "5rem";
  const sidebarWidthClosed = "1rem";

  return (
    <div
      className="relative flex flex-col transition-all duration-300 ease-in-out overflow-hidden"
      style={{
        height: "100vh",
        width: isSidebarOpen
          ? `calc(100% - ${sidebarWidthOpen})`
          : `calc(100% - ${sidebarWidthClosed})`,
        marginLeft: isSidebarOpen ? sidebarWidthOpen : sidebarWidthClosed,
        padding: "1.2rem 1.5rem",
      }}
    >
      {/* <PageHeader mainTitle="Anode Details" /> */}
      <PageHeader mainTitle="Anode" subTitle="Anode Details" />

      <ShiftInfo />

      <div className="w-full mt-[2rem] flex-1 ">
        {/* tabel search  */}

        <div className="flex item-center mb-3">
          <TableSearch
            value={globalFilter}
            onChange={setGlobalFilter}
            placeholder="Search..."
          />
        </div>
        <div className="w-full h-full overflow-x-auto overflow-y-auto font-urbanist">
          <AnodeDetailsTable
            data={details}
            onEdit={(row) => setEditRow(row)} // ⭐ OPEN MODAL
            onDelete={(row) => {
              console.log("DELETE NOT IMPLEMENTED YET", row);
            }}
            // ✅ PASS SEARCH STATE
            globalFilter={globalFilter}
            setGlobalFilter={setGlobalFilter}
          />
        </div>
      </div>

      {/* ===== EDIT MODAL ===== */}
      <AnodeDetailsModal
        isOpen={!!editRow}
        initialData={editRow}
        onClose={() => setEditRow(null)}
        onSubmit={async (payload) => {
          await dispatch(updateAnodeDetails(payload));
          setEditRow(null);
          fetchDetails(); // 🔁 refresh list
        }}
      />
    </div>
  );
}

export default AnodeDetails;
