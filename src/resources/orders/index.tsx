import { Box } from "@mui/material";
import { Create, Datagrid, DeleteButton, Edit, EditButton, List, SaveButton, TextField, Toolbar } from "react-admin";

import { AppNumberInput, AppSimpleForm, AppTextInput } from "../../components/formInputs";
import { ResourcePageActions } from "../../components/resourcePageActions";

export function OrderList() {
  return (
    <List>
      <Datagrid rowClick="edit">
        <TextField source="code" />
        <TextField source="status" />
        <TextField source="quoteId" />
        <TextField source="customerId" />
        <EditButton />
      </Datagrid>
    </List>
  );
}

function OrderForm() {
  return (
    <Box
      sx={{
        display: "grid",
        gap: 2,
        gridTemplateColumns: { md: "repeat(2, minmax(0, 1fr))", xs: "1fr" },
        width: "100%",
      }}
    >
      <AppTextInput label="Mã đơn hàng" source="code" />
      <AppTextInput label="Trạng thái" source="status" />
      <AppNumberInput label="Mã báo giá" source="quoteId" />
      <AppNumberInput label="Mã khách hàng" source="customerId" />
      <AppNumberInput label="Tổng tiền" source="totalAmount" sx={{ gridColumn: "1 / -1" }} />
    </Box>
  );
}

function OrderFormToolbar({ showDelete }: { showDelete: boolean }) {
  return (
    <Toolbar sx={{ display: "flex", gap: 1, justifyContent: "space-between", width: "100%" }}>
      <SaveButton label="LƯU" />
      {showDelete ? <DeleteButton label="XÓA" /> : <Box />}
    </Toolbar>
  );
}

export function OrderCreate() {
  return (
    <Create actions={<ResourcePageActions to="/orders" />}>
      <AppSimpleForm toolbar={<OrderFormToolbar showDelete={false} />}>
        <OrderForm />
      </AppSimpleForm>
    </Create>
  );
}

export function OrderEdit() {
  return (
    <Edit actions={<ResourcePageActions to="/orders" />}>
      <AppSimpleForm toolbar={<OrderFormToolbar showDelete={true} />}>
        <OrderForm />
      </AppSimpleForm>
    </Edit>
  );
}
