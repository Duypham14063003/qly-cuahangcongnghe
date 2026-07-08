import { createTheme } from "@mui/material/styles";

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
    borderRadius: 10,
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
  },
});
