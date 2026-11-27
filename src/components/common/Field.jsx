function Field({
  label,
  name,
  form,
  errors,
  onChange,
  type = "text",
  hint,
  area = false,
  disabled = false,
}) {
  const Input = area ? "textarea" : "input";
  const hasError = Boolean(errors?.[name]);

  return (
    <div className="mb-3.5 flex flex-col gap-1.5">
      <label
        htmlFor={name}
        className="text-[0.92rem] font-semibold text-gray-800"
      >
        {label}
      </label>
      <Input
        id={name}
        name={name}
        type={area ? undefined : type}
        value={form?.[name] ?? ""}
        onChange={onChange}
        disabled={disabled}
        aria-invalid={hasError ? "true" : "false"}
        className={`rounded-lg border bg-white px-3 py-2.5 text-gray-800 outline-none focus:ring-2 focus:ring-[#0f766e]/20 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500 ${
          area ? "min-h-[84px] resize-y" : ""
        } ${
          hasError
            ? "border-red-600"
            : "border-slate-300 focus:border-[#0f766e]"
        }`}
      />
      {hint && !hasError && (
        <span className="text-xs text-gray-500">{hint}</span>
      )}
      {hasError && (
        <span className="text-[0.85rem] text-red-700">{errors[name]}</span>
      )}
    </div>
  );
}

export default Field;