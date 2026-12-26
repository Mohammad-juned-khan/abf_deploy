import { useEffect, useState } from 'react';
import CustomInput from '../../common/custom/CustomInput';

function AnodePacketModal({ isOpen, onClose, onSubmit, initialData }) {
  if (!isOpen) return null;

  const [formData, setFormData] = useState({
    sn: '',
    packet_no: '',
    anode_ocr_number: '',
  });

  useEffect(() => {
    if (!isOpen || !initialData) return;

    setFormData({
      sn: initialData.sn ?? '',
      packet_no: initialData.packet_number ?? '',
      anode_ocr_number: Array.isArray(initialData.anode_numbers)
        ? initialData.anode_numbers.join(', ')
        : '',
    });
  }, [isOpen, initialData]);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();

    onSubmit({
      sn: formData.sn,
      packet_no: formData.packet_no,
      anode_ocr_number: formData.anode_ocr_number
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean),
    });
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-transparent bg-opacity-30 backdrop-blur-sm z-50 font-urbanist">
      <div className="bg-white text-black rounded-[12px] w-full max-w-lg shadow-lg overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-center bg-[#EBF5FA] px-5 py-3 border-b border-[#dbe9ef] font-urbanist">
          <h2 className="text-[22px] font-semibold text-[#3A3A3A]">
            Update Anode Packet
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 text-xl font-bold hover:text-gray-700 transition cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          <form onSubmit={handleSubmit}>
            <CustomInput
              label="Packet Number"
              type="text"
              name="packet_no"
              value={formData.packet_no}
              disabled
            />

            <CustomInput
              label="Anode OCR Numbers (comma separated)"
              type="text"
              name="anode_ocr_number"
              value={formData.anode_ocr_number}
              onChange={handleChange}
              required
            />

            <div className="flex justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={onClose}
                className="w-[101.5px] h-[35px] border border-[#27A5CC] text-[#27A5CC] rounded-[8px]"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="w-[101.5px] h-[35px] bg-[#27A5CC] text-white rounded-[8px]"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AnodePacketModal;
