import { Create, Datagrid, Edit, EditButton, List, NumberInput, SimpleForm, TextField, TextInput } from "react-admin";

export function LedProductList() {
  return (
    <List>
      <Datagrid rowClick="edit">
        <TextField source="name" />
        <TextField source="brand" />
        <TextField source="model" />
        <TextField source="environment" />
        <EditButton />
      </Datagrid>
    </List>
  );
}

function ProductForm() {
  return (
    <SimpleForm>
      <TextInput label="Tên sản phẩm" source="name" />
      <TextInput label="Thương hiệu" source="brand" />
      <TextInput label="Xuất xứ" source="origin" />
      <TextInput label="Model" source="model" />
      <TextInput label="Môi trường" source="environment" />
      <TextInput label="Điểm ảnh LED" source="ledPoint" />
      <NumberInput label="Rộng module" source="moduleWidth" />
      <NumberInput label="Cao module" source="moduleHeight" />
      <NumberInput label="Pixel rộng / module" source="pixelWidthPerModule" />
      <NumberInput label="Pixel cao / module" source="pixelHeightPerModule" />
      <NumberInput label="Số module / nguồn" source="maxModulesPerPSU" />
      <NumberInput label="Số module / card" source="maxModulesPerCard" />
      <NumberInput label="Đơn giá module" source="unitPricePerModule" />
      <NumberInput label="Đơn giá nguồn" source="unitPricePerPSU" />
      <NumberInput label="Đơn giá card" source="unitPricePerCard" />
      <NumberInput label="Tổng khung + thi công / m2" source="frameLaborPerM2" />
      <NumberInput label="Khung sắt / m2" source="frameCostPerM2" />
      <NumberInput label="Thi công / m2" source="installationCostPerM2" />
      <NumberInput label="Giá bộ xử lý" source="processorPrice" />
      <NumberInput label="Giá dây cáp" source="cablePrice" />
      <TextInput label="Mô tả module" multiline source="moduleSpec" />
      <TextInput label="Trạng thái" source="status" />
    </SimpleForm>
  );
}

export function LedProductCreate() {
  return (
    <Create>
      <ProductForm />
    </Create>
  );
}

export function LedProductEdit() {
  return (
    <Edit>
      <ProductForm />
    </Edit>
  );
}
