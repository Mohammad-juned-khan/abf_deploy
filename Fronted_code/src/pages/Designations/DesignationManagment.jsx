import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  createDesignation,
  deleteDesignation,
  fetchDesignations,
  updateDesignation,
} from "../../features/designations/designationSlice";

import toastService from "../../components/toastService";
import DesignationTable from "./DesignationTable";

import PageHeader from "../../components/PageHeader";
import ShiftInfo from "../../components/ShiftInfo";
import Spinner from "../../components/Spinner";
import DesignationModal from "./DesignationModal";

import CustomDeleteModal from "../../common/custom/CustomDeleteModal";

/// rbac permission
import { usePermission } from "../../rbac/usePermission";

import { AddUserIcon } from "../../assets/icons/UserIcons";

// TabelSearch

import TableSearch from "../../common/Table/TableSearch";

function DesignationManagment({ isSidebarOpen }) {
  const canCreateDesignation = usePermission("create_designation");

  const {
    designations,
    loading: designationLoading,
    error: designationError,
  } = useSelector((state) => state.designations);

  const [modalOpen, setModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentDesignation, setCurrentDesignation] = useState(null);

  const [showConfirm, setShowConfirm] = useState(false);

  const [designationToDelete, setDesignationToDelete] = useState(null);

  // add search

  const [globalFilter, setGlobalFilter] = useState("");

  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchDesignations());
  }, [dispatch]);

  const handleOpenCreateModal = () => {
    setIsEditMode(false);
    setCurrentDesignation(null);
    setModalOpen(true);
  };

  const handleEdit = (designation) => {
    setIsEditMode(true);
    setCurrentDesignation(designation);
    setModalOpen(true);
  };

  const handleDelete = (designation_id) => {
    setDesignationToDelete(designation_id);
    setShowConfirm(true);
  };

  const confirmDelete = () => {
    dispatch(deleteDesignation(designationToDelete)).then((result) => {
      if (deleteDesignation.fulfilled.match(result)) {
        toastService.success("Designation deleted successfully");
      } else {
        const errorMessage =
          result.payload?.message ||
          result.payload?.error ||
          result.error?.message ||
          "Unknown error";

        toastService.error(`Failed to delete designation: ${errorMessage}`);
      }
    });

    setShowConfirm(false);
    setDesignationToDelete(null);
  };

  const handleSubmit = (formData) => {
    const payload = { ...formData };

    if (isEditMode && currentDesignation) {
      dispatch(
        updateDesignation({
          designation_id: currentDesignation.designation_id,
          designationData: payload,
        }),
      ).then((result) => {
        if (updateDesignation.fulfilled.match(result)) {
          toastService.success("Designation updated successfully");
          setModalOpen(false);
          setCurrentDesignation(null);
        } else {
          toastService.error(
            `Failed to update designation: ${
              result.payload?.message || "Unknown error"
            }`,
          );
        }
      });
    } else {
      dispatch(createDesignation(payload)).then((result) => {
        if (createDesignation.fulfilled.match(result)) {
          toastService.success("Designation created successfully");
          setModalOpen(false);
          dispatch(fetchDesignations());
        } else {


          const msg =
            result.payload || // ✅ already string from rejectWithValue
            result.error?.message ||
            "Unknown error";

          if (msg.includes("Designation already exists")) {
            toastService.error("Designation already exists!");

            //  FIX: prevents modal from reopening
            setCurrentDesignation(null);
            setModalOpen(false);
            return;
          } else {
            toastService.error(` ${msg}`);
          }
        }
      });
    }
  };

  const sidebarWidthOpen = "5rem";
  const sidebarWidthClosed = "1rem";

  const isLoading = designationLoading;

  return (
    <div
      className="
        relative flex flex-col 
        transition-all duration-300 ease-in-out
        overflow-x-hidden overflow-y-auto
        font-urbanist
        w-full max-w-[1900px]
        mx-auto
        px-4 md:px-6 lg:px-8
        pt-4 md:pt-4
        space-y-1
      "
      style={{
        height: "100vh",
        marginLeft: isSidebarOpen ? sidebarWidthOpen : sidebarWidthClosed,
      }}
    >
      {/* ===== PAGE HEADER ===== */}
      <PageHeader mainTitle="User Management" subTitle="Designation" />

      {/* ===== SHIFT INFO ===== */}
      <ShiftInfo />

      {/* ===== ACTION ROW ===== */}
      <div
        className="
          flex flex-wrap justify-between items-center
          gap-4 mt-4 mb-2
        "
      >
        <div className="flex item-center">
          <TableSearch
            value={globalFilter}
            onChange={setGlobalFilter}
            placeholder="Search..."
          />
        </div>

        {canCreateDesignation && (
          <button
            onClick={handleOpenCreateModal}
            className="
            bg-[#27A5CC] text-white
            cursor-pointer
            w-full sm:w-[12.5rem] h-[2.7rem]
            flex items-center justify-center gap-2
            rounded-lg px-4 py-2
            font-medium shadow-sm hover:shadow-md
            transition-all active:scale-[0.98]
          "
          >
            <AddUserIcon />

            <span className="font-medium">Create Designation</span>
          </button>
        )}
      </div>

      {/* ===== TABLE ===== */}
      <div className="w-full mt-[2rem]">
        {isLoading ? (
          <Spinner />
        ) : (
          <DesignationTable
            designations={designations}
            onEdit={handleEdit}
            onDelete={handleDelete}
            //  PASS SEARCH STATE
            globalFilter={globalFilter}
            setGlobalFilter={setGlobalFilter}
          />
        )}
      </div>

      {/* ===== MODAL ===== */}
      {modalOpen && (
        <DesignationModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          onSubmit={handleSubmit}
          isEditMode={isEditMode}
          initialData={currentDesignation}
        />
      )}
      {/* ===== DELETE CONFIRMATION ===== */}
      {showConfirm && (
        <CustomDeleteModal
          isOpen={showConfirm}
          onClose={() => setShowConfirm(false)}
          onConfirm={confirmDelete}
          title="Delete Designation?"
          message="Are you sure you want to delete this Designation?"
        />
      )}
    </div>
  );
}

export default DesignationManagment;
