import { Create, Datagrid, Edit, EditButton, List, SimpleForm, TextField, TextInput } from "react-admin";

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
    <SimpleForm>
      <TextInput label="Tên khách hàng" source="name" />
      <TextInput label="Công ty" source="company" />
      <TextInput label="Số điện thoại" source="phone" />
      <TextInput label="Email" source="email" />
      <TextInput label="Địa chỉ" multiline source="address" />
      <TextInput label="Ghi chú" multiline source="note" />
    </SimpleForm>
  );
}

export function CustomerCreate() {
  return (
    <Create>
      <CustomerForm />
    </Create>
  );
}

export function CustomerEdit() {
  return (
    <Edit>
      <CustomerForm />
    </Edit>
  );
}
