import DashboardIcon from "@mui/icons-material/Dashboard";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import PeopleIcon from "@mui/icons-material/People";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import { Admin, CustomRoutes, Resource } from "react-admin";
import { Route } from "react-router-dom";

import { DashboardPage } from "../resources/dashboard/DashboardPage";
import { CustomerCreate, CustomerEdit, CustomerList } from "../resources/customers";
import { InventoryItemCreate, InventoryItemEdit, InventoryItemList } from "../resources/inventory-items";
import { LedProductCreate, LedProductEdit, LedProductImport, LedProductList } from "../resources/led-products";
import {
  LedQuoteCreate,
  LedQuoteEdit,
  LedQuoteList,
  LedQuoteShow,
} from "../resources/led-quotes";
import { OrderCreate, OrderEdit, OrderList } from "../resources/orders";
import { dataProvider } from "../data/dataProvider";
import { i18nProvider } from "./i18n";
import { theme } from "./theme";

export function App() {
  return (
    <Admin dashboard={DashboardPage} dataProvider={dataProvider} i18nProvider={i18nProvider} theme={theme}>
      <CustomRoutes>
        <Route path="/quotes/new" element={<LedQuoteCreate />} />
        <Route path="/led-products/import" element={<LedProductImport />} />
      </CustomRoutes>
      <Resource
        name="led-quotes"
        list={LedQuoteList}
        create={LedQuoteCreate}
        edit={LedQuoteEdit}
        show={LedQuoteShow}
        icon={ReceiptLongIcon}
        options={{ label: "Báo giá LED" }}
      />
      <Resource
        name="led-products"
        list={LedProductList}
        create={LedProductCreate}
        edit={LedProductEdit}
        icon={Inventory2Icon}
        options={{ label: "Cấu hình sản phẩm" }}
      />
      <Resource
        name="inventory-items"
        list={InventoryItemList}
        create={InventoryItemCreate}
        edit={InventoryItemEdit}
        icon={ShoppingBagIcon}
        options={{ label: "Danh mục vật tư" }}
      />
      <Resource
        name="customers"
        list={CustomerList}
        create={CustomerCreate}
        edit={CustomerEdit}
        icon={PeopleIcon}
        options={{ label: "Khách hàng" }}
      />
      <Resource
        name="orders"
        list={OrderList}
        create={OrderCreate}
        edit={OrderEdit}
        icon={DashboardIcon}
        options={{ label: "Đơn hàng" }}
      />
    </Admin>
  );
}
