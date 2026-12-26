import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

function BackHeader({ title, onBack }) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

  return (
    <div className="flex items-center gap-3">
      {/* Back Icon Button */}
      <button
        onClick={handleBack}
        className="p-2 rounded-lg hover:bg-[#EAF7FD] transition"
        title="Go Back"
      >
        <ArrowLeft size={20} className="text-[#2DAFE6]" />
      </button>

      {/* Title */}
      <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
    </div>
  );
}

export default BackHeader;
