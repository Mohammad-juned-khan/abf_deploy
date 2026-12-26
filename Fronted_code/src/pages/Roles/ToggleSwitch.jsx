function ToggleSwitch({ checked, onChange }) {
  return (
    <label
      className="inline-flex items-center cursor-pointer select-none"
      onClick={() => onChange(!checked)}
    >
      {/* Track */}
      <div
        className={`
          relative w-12 h-6 rounded-full transition-all duration-200
          ${checked ? "bg-[#27A5CC]" : "bg-gray-300"}
        `}
      >
        {/* Ball */}
        <span
          className={`
            absolute top-[2px] w-5 h-5 rounded-full bg-white transition-all duration-200
            ${checked ? "left-[26px]" : "left-[2px]"}
          `}
        ></span>
      </div>

      <span className="ml-3">{checked ? "Active" : "Inactive"}</span>
    </label>
  );
}

export default ToggleSwitch;
