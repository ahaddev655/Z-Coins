function InputItem({
  label,
  placeholder = " ",
  value,
  onChange,
  name,
  id,
  type = "text",
  disabled = false,
  error = "",
}) {
  const inputId = id || name;

  return (
    <div className="relative w-full">
      <input
        type={type}
        name={name}
        id={inputId}
        placeholder={placeholder}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        className={[
          "block w-full h-12 px-3.5 text-sm font-medium text-blue-950 bg-white",
          "border-2 rounded-xl appearance-none outline-none transition-colors peer",
          error
            ? "border-red-400 focus:border-red-600"
            : "border-gray-200 hover:border-slate-300 focus:border-blue-900",
          disabled
            ? "bg-slate-50 text-slate-400 border-slate-100 cursor-not-allowed"
            : "",
        ]
          .filter(Boolean)
          .join(" ")}
        onChange={onChange}
        value={value ?? ""}
      />
      <label
        htmlFor={inputId}
        className={[
          "absolute text-xs font-semibold duration-200 transform -translate-y-1/2 top-0 z-10 origin-left left-3",
          "peer-placeholder-shown:scale-100 peer-placeholder-shown:top-1/2 peer-placeholder-shown:text-sm peer-placeholder-shown:font-medium peer-placeholder-shown:text-gray-400",
          "peer-focus:top-0 peer-focus:scale-75 peer-focus:-translate-y-1/2",
          "peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:scale-75",
          "bg-white px-2 pointer-events-none",
          error
            ? "text-red-600 peer-focus:text-red-600"
            : "text-gray-500 peer-focus:text-blue-900",
        ].join(" ")}
      >
        {label}
      </label>
      {error && (
        <p className="mt-1.5 text-[11px] font-semibold text-red-600">{error}</p>
      )}
    </div>
  );
}

export default InputItem;
