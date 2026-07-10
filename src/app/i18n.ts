type Messages = Record<string, string>;

const viMessages: Messages = {
  "ra.action.create": "Tạo mới",
  "ra.action.edit": "Chỉnh sửa",
  "ra.action.delete": "Xóa",
  "ra.action.save": "Lưu",
  "ra.action.export": "Xuất",
  "ra.action.show": "Xem",
  "ra.action.refresh": "Làm mới",
  "ra.page.dashboard": "Dashboard",
  "ra.page.list": "Danh sách",
  "ra.page.create": "Tạo mới",
  "ra.page.edit": "Chỉnh sửa",
  "ra.page.show": "Chi tiết",
  "ra.navigation.page_rows_per_page": "Số dòng mỗi trang",
  "ra.navigation.page_range_info": "%{offsetBegin}-%{offsetEnd} / %{total}",
  "ra.navigation.no_results": "Không có dữ liệu",
};

function formatMessage(message: string, options?: Record<string, unknown>) {
  return message.replace(/%\{(\w+)\}/g, (_, token: string) => {
    const value = options?.[token];
    return value == null ? "" : String(value);
  });
}

function translate(key: string, options?: { _: string } & Record<string, unknown>) {
  const message = viMessages[key] ?? options?._ ?? key;
  return formatMessage(message, options);
}

export const i18nProvider = {
  translate,
  changeLocale: async () => {},
  getLocale: () => "vi",
};
