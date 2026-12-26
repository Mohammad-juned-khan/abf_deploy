import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import CustomButton from "../../common/custom/CustomButton";
import CustomInput from "../../common/custom/CustomInput";
import CustomDropdown from "../../common/custom/CustomDropdown";

import {
  createRoverInitiate,
  fetchRoverInitiations,
} from "../../features/roverInitiate/roverInitiateSlice";
import toastService from "../../components/toastService";

function RoverInitializeModal({ onClose }) {
  const dispatch = useDispatch();

  const { sectionList, shiftList, loading } = useSelector(
    (state) => state.roverInitiate,
  );

  // 🔒 SAME FORM STATE (unchanged)
  const [form, setForm] = useState({
    operator_name: "",
    shift_name: "",
    section_no: "",
    comment: "",
  });

  // 🔒 SAME HANDLERS (unchanged)
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = () => {
    dispatch(createRoverInitiate(form)).then(() => {
      dispatch(fetchRoverInitiations());
      toastService.success("Create Rover Initialize");
      onClose();
    });
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm z-50">
      <div className="bg-white text-black rounded-[12px] w-full max-w-md shadow-lg overflow-hidden animate-fadeIn">
        {/* ===== HEADER ===== */}
        <div className="flex justify-between items-center bg-[#EBF5FA] px-5 py-3 border-b border-[#dbe9ef]">
          <h2 className="text-[18px] font-semibold text-[#3A3A3A]">
            Rover Initialize
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 text-xl font-bold hover:text-gray-700 cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* ===== BODY ===== */}
        <div className="p-5 flex flex-col gap-5">
          {/* OPERATOR NAME */}
          <CustomInput
            label="Operator Name"
            placeholder="Enter operator name"
            name="operator_name"
            value={form.operator_name}
            onChange={handleChange}
            required
          />

          {/* SHIFT SELECT (RADIO STYLE) */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-700">
              Select Shift
            </label>

            <div className="flex gap-6">
              {shiftList?.map((shift) => (
                <label
                  key={shift.id}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <div
                    className={`w-[18px] h-[18px] rounded-full border flex items-center justify-center
                      ${
                        form.shift_name === shift.shift_name
                          ? "bg-[#27A5CC] border-[#27A5CC]"
                          : "bg-white border-gray-400"
                      }
                    `}
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        shift_name: shift.shift_name,
                      }))
                    }
                  >
                    <span
                      className={`w-[6px] h-[6px] rounded-full ${
                        form.shift_name === shift.shift_name
                          ? "bg-white"
                          : "bg-transparent"
                      }`}
                    />
                  </div>

                  <span className="text-[15px] text-gray-800">
                    Shift {shift.shift_name}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* SECTION SELECT */}

          <CustomDropdown
            label="Select Section"
            name="section_no"
            value={form.section_no}
            onChange={handleChange}
            options={sectionList}
            optionLabel="section_no"
            optionValue="section_no"
            placeholder="Select Section"
          />

          {/* COMMENT */}
          <CustomInput
            label="Comment"
            placeholder="Add Comment"
            type="text"
            name="comment"
            value={form.comment}
            onChange={handleChange}
          />
        </div>

        {/* ===== FOOTER ===== */}
        <div className="flex justify-end gap-3 px-5 py-4 border-t border-gray-200">
          <CustomButton
            type="button"
            onClick={onClose}
            className="w-[100px] h-[40px] !text-[#27A5CC] bg-white border !border-[#2DAFE6] text-sm"
          >
            Cancel
          </CustomButton>

          <CustomButton
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="w-[100px] h-[40px] bg-[#2DAFE6] text-sm"
          >
            Initialize
          </CustomButton>
        </div>
      </div>
    </div>
  );
}

export default RoverInitializeModal;
