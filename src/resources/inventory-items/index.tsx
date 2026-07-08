import { Create, Datagrid, Edit, EditButton, List, NumberInput, SimpleForm, TextField, TextInput } from "react-admin";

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
    <SimpleForm>
      <TextInput label="Mã SKU" source="sku" />
      <TextInput label="Tên vật tư" source="name" />
      <TextInput label="Nhóm vật tư" source="category" />
      <TextInput label="Đơn vị tính" source="unit" />
      <NumberInput label="Đơn giá" source="unitPrice" />
      <TextInput label="Trạng thái" source="status" />
      <TextInput label="Ghi chú" multiline source="note" />
    </SimpleForm>
  );
}

export function InventoryItemCreate() {
  return (
    <Create>
      <InventoryForm />
    </Create>
  );
}

export function InventoryItemEdit() {
  return (
    <Edit>
      <InventoryForm />
    </Edit>
  );
}
