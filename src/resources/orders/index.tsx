import { Create, Datagrid, Edit, EditButton, List, NumberInput, SimpleForm, TextField, TextInput } from "react-admin";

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
    <SimpleForm>
      <TextInput label="Mã đơn hàng" source="code" />
      <NumberInput label="Mã báo giá" source="quoteId" />
      <NumberInput label="Mã khách hàng" source="customerId" />
      <TextInput label="Trạng thái" source="status" />
      <NumberInput label="Tổng tiền" source="totalAmount" />
    </SimpleForm>
  );
}

export function OrderCreate() {
  return (
    <Create>
      <OrderForm />
    </Create>
  );
}

export function OrderEdit() {
  return (
    <Edit>
      <OrderForm />
    </Edit>
  );
}
