import { Box } from "@mui/material";
import { Create, Datagrid, DeleteButton, Edit, EditButton, List, SaveButton, TextField, Toolbar } from "react-admin";

import { AppNumberInput, AppSimpleForm, AppTextInput } from "../../components/formInputs";
import { ResourcePageActions } from "../../components/resourcePageActions";

export function InventoryItemList() {
  return (
    <List>
      <Datagrid rowClick="edit">
        <TextField source="sku" />
        <TextField source="name" />
        <TextField source="category" />
        <TextField source="unit" />
        <TextField source="status" />
        <EditButton />
      </Datagrid>
    </List>
  );
}

function InventoryForm() {
  return (
    <Box
      sx={{
        display: "grid",
        gap: 2,
        gridTemplateColumns: { md: "repeat(2, minmax(0, 1fr))", xs: "1fr" },
        width: "100%",
      }}
    >
      <AppTextInput label="Mã SKU" source="sku" />
      <AppTextInput label="Tên vật tư" source="name" />
      <AppTextInput label="Nhóm vật tư" source="category" />
      <AppTextInput label="Đơn vị tính" source="unit" />
      <AppNumberInput label="Đơn giá" source="unitPrice" />
      <AppTextInput label="Trạng thái" source="status" />
      <AppTextInput label="Ghi chú" multiline source="note" sx={{ gridColumn: "1 / -1" }} />
    </Box>
  );
}

function InventoryFormToolbar({ showDelete }: { showDelete: boolean }) {
  return (
    <Toolbar sx={{ display: "flex", gap: 1, justifyContent: "space-between", width: "100%" }}>
      <SaveButton label="LƯU" />
      {showDelete ? <DeleteButton label="XÓA" /> : <Box />}
    </Toolbar>
  );
}

export function InventoryItemCreate() {
  return (
    <Create actions={<ResourcePageActions to="/inventory-items" />}>
      <AppSimpleForm toolbar={<InventoryFormToolbar showDelete={false} />}>
        <InventoryForm />
      </AppSimpleForm>
    </Create>
  );
}

export function InventoryItemEdit() {
  return (
    <Edit actions={<ResourcePageActions to="/inventory-items" />}>
      <AppSimpleForm toolbar={<InventoryFormToolbar showDelete={true} />}>
        <InventoryForm />
      </AppSimpleForm>
    </Edit>
  );
}
