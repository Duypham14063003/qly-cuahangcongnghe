import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import { Button, EditButton, TopToolbar, useRedirect } from "react-admin";

export function BackPageAction({ to }: { to: string }) {
  const redirect = useRedirect();

  return (
    <Button
      label="Quay lại"
      onClick={() => redirect(to)}
      startIcon={<ArrowBackRoundedIcon />}
    />
  );
}

export function ResourcePageActions({
  to,
  showEdit = false,
}: {
  to: string;
  showEdit?: boolean;
}) {
  return (
    <TopToolbar sx={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
      <BackPageAction to={to} />
      {showEdit ? <EditButton label="Chỉnh sửa" /> : null}
    </TopToolbar>
  );
}
