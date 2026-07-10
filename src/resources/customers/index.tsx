import { Box } from "@mui/material";
import { Create, Datagrid, DeleteButton, Edit, EditButton, List, SaveButton, TextField, Toolbar } from "react-admin";

import { AppSimpleForm, AppTextInput } from "../../components/formInputs";
import { ResourcePageActions } from "../../components/resourcePageActions";

export function CustomerList() {
  return (
    <List>
      <Datagrid rowClick="edit">
        <TextField source="name" />
        <TextField source="company" />
        <TextField source="phone" />
        <TextField source="email" />
        <EditButton />
      </Datagrid>
    </List>
  );
}

function CustomerForm() {
  return (
    <Box
      sx={{
        display: "grid",
        gap: 2,
        gridTemplateColumns: { md: "repeat(2, minmax(0, 1fr))", xs: "1fr" },
        width: "100%",
      }}
    >
      <AppTextInput label="Tên khách hàng" source="name" />
      <AppTextInput label="Công ty" source="company" />
      <AppTextInput label="Số điện thoại" source="phone" />
      <AppTextInput label="Email" source="email" />
      <AppTextInput label="Địa chỉ" multiline source="address" sx={{ gridColumn: "1 / -1" }} />
      <AppTextInput label="Ghi chú" multiline source="note" sx={{ gridColumn: "1 / -1" }} />
    </Box>
  );
}

function CustomerFormToolbar({ showDelete }: { showDelete: boolean }) {
  return (
    <Toolbar sx={{ display: "flex", gap: 1, justifyContent: "space-between", width: "100%" }}>
      <SaveButton label="LƯU" />
      {showDelete ? <DeleteButton label="XÓA" /> : <Box />}
    </Toolbar>
  );
}

export function CustomerCreate() {
  return (
    <Create actions={<ResourcePageActions to="/customers" />}>
      <AppSimpleForm toolbar={<CustomerFormToolbar showDelete={false} />}>
        <CustomerForm />
      </AppSimpleForm>
    </Create>
  );
}

export function CustomerEdit() {
  return (
    <Edit actions={<ResourcePageActions to="/customers" />}>
      <AppSimpleForm toolbar={<CustomerFormToolbar showDelete={true} />}>
        <CustomerForm />
      </AppSimpleForm>
    </Edit>
  );
}
