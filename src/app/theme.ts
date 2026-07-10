import { createTheme } from "@mui/material/styles";

import { appFieldSx } from "./formStyles";

export const theme = createTheme({
  palette: {
    primary: {
      main: "#0B3C5D",
    },
    secondary: {
      main: "#E67E22",
    },
    background: {
      default: "#F5F7FA",
    },
  },
  shape: {
    borderRadius: 6,
  },
  typography: {
    fontFamily: '"Be Vietnam Pro", system-ui, sans-serif',
    h4: {
      fontWeight: 700,
    },
    h5: {
      fontWeight: 700,
    },
    h6: {
      fontWeight: 700,
    },
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          border: "1px solid #D8E0E8",
          boxShadow: "0 16px 32px rgba(11, 60, 93, 0.08)",
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        fullWidth: true,
        variant: "filled",
      },
    },
    MuiInputLabel: {
      defaultProps: {
        shrink: true,
      },
      styleOverrides: {
        root: {
          color: appFieldSx["& .MuiInputLabel-root"].color,
          fontSize: appFieldSx["& .MuiInputLabel-root"].fontSize,
          left: appFieldSx["& .MuiInputLabel-root"].left,
          transform: appFieldSx["& .MuiInputLabel-root"].transform,
          "&.Mui-focused": {
            color: appFieldSx["& .MuiInputLabel-root.Mui-focused"].color,
          },
          "&.MuiInputLabel-shrink": {
            color: appFieldSx["& .MuiInputLabel-root.MuiInputLabel-shrink"].color,
            transform: appFieldSx["& .MuiInputLabel-root.MuiInputLabel-shrink"].transform,
          },
        },
      },
    },
    MuiFilledInput: {
      styleOverrides: {
        root: {
          alignItems: appFieldSx["& .MuiFilledInput-root"].alignItems,
          background: appFieldSx["& .MuiFilledInput-root"].background,
          border: appFieldSx["& .MuiFilledInput-root"].border,
          borderRadius: appFieldSx["& .MuiFilledInput-root"].borderRadius,
          minHeight: appFieldSx["& .MuiFilledInput-root"].minHeight,
          overflow: appFieldSx["& .MuiFilledInput-root"].overflow,
          transition: appFieldSx["& .MuiFilledInput-root"].transition,
          "&:hover": {
            background: appFieldSx["& .MuiFilledInput-root:hover"].background,
          },
          "&.Mui-focused": {
            background: appFieldSx["& .MuiFilledInput-root.Mui-focused"].background,
            borderColor: appFieldSx["& .MuiFilledInput-root.Mui-focused"].borderColor,
            boxShadow: appFieldSx["& .MuiFilledInput-root.Mui-focused"].boxShadow,
          },
          "&:before": {
            borderBottom: appFieldSx["& .MuiFilledInput-root:before"].borderBottom,
          },
          "&:hover:not(.Mui-disabled, .Mui-error):before": {
            borderBottom: appFieldSx["& .MuiFilledInput-root:hover:not(.Mui-disabled, .Mui-error):before"].borderBottom,
          },
          "&:after": {
            borderBottom: appFieldSx["& .MuiFilledInput-root:after"].borderBottom,
          },
        },
        input: {
          fontSize: appFieldSx["& .MuiFilledInput-input"].fontSize,
          lineHeight: appFieldSx["& .MuiFilledInput-input"].lineHeight,
          padding: appFieldSx["& .MuiFilledInput-input"].padding,
          "&::placeholder": {
            color: appFieldSx["& .MuiInputBase-input::placeholder"].color,
            opacity: appFieldSx["& .MuiInputBase-input::placeholder"].opacity,
          },
        },
      },
    },
    MuiFormHelperText: {
      styleOverrides: {
        root: {
          fontSize: appFieldSx["& .MuiFormHelperText-root"].fontSize,
          marginLeft: appFieldSx["& .MuiFormHelperText-root"].marginLeft,
          marginTop: appFieldSx["& .MuiFormHelperText-root"].marginTop,
        },
      },
    },
  },
});
