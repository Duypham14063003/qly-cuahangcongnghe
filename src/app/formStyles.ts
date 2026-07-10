export const appFieldSx = {
  width: "100%",
  minWidth: 0,
  "& .MuiFilledInput-root": {
    alignItems: "flex-end",
    background: "#eef2f8",
    border: "1px solid transparent",
    borderRadius: 1,
    minHeight: 56,
    overflow: "hidden",
    transition: "border-color 0.18s ease, box-shadow 0.18s ease, background-color 0.18s ease",
  },
  "& .MuiFilledInput-root:hover": {
    background: "#e8edf5",
  },
  "& .MuiFilledInput-root.Mui-focused": {
    background: "#f4f7fc",
    borderColor: "#adc0dd",
    boxShadow: "0 0 0 3px rgba(173, 192, 221, 0.18)",
  },
  "& .MuiFilledInput-root:before": {
    borderBottom: "1px solid #adc0dd !important",
  },
  "& .MuiFilledInput-root:hover:not(.Mui-disabled, .Mui-error):before": {
    borderBottom: "1px solid #93acd2 !important",
  },
  "& .MuiFilledInput-root:after": {
    borderBottom: "2px solid #adc0dd !important",
  },
  "& .MuiFilledInput-input": {
    fontSize: 15,
    lineHeight: 1.35,
    padding: "26px 14px 8px",
  },
  "& .MuiInputLabel-root": {
    color: "#5f6b7a",
    fontSize: 13,
    left: 4,
    transform: "translate(10px, 10px) scale(1)",
  },
  "& .MuiInputLabel-root.Mui-focused": {
    color: "#5f6b7a",
  },
  "& .MuiInputLabel-root.MuiInputLabel-shrink": {
    color: "#5f6b7a",
    transform: "translate(10px, 9px) scale(0.88)",
  },
  "& .MuiFormHelperText-root": {
    fontSize: 11,
    marginLeft: 0,
    marginTop: 6,
  },
  "& .MuiSelect-select": {
    minHeight: "0 !important",
  },
  "& .MuiInputBase-input::placeholder": {
    color: "#94a3b8",
    opacity: 1,
  },
} as const;

export const appMultilineFieldSx = {
  ...appFieldSx,
  "& .MuiFilledInput-root": {
    ...appFieldSx["& .MuiFilledInput-root"],
    alignItems: "stretch",
    minHeight: 84,
  },
  "& .MuiFilledInput-input": {
    ...appFieldSx["& .MuiFilledInput-input"],
    paddingTop: "28px",
  },
} as const;

export const appSimpleFormSx = {
  "& .RaSimpleForm-form": {
    maxWidth: 980,
    width: "100%",
  },
  "& .RaInput-root": {
    marginBottom: 0,
    width: "100%",
  },
} as const;
