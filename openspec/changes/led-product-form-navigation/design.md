## Context

The LED product create/edit screens are currently rendered as custom form pages inside React Admin `Create` and `Edit` wrappers, but they do not expose any page-level navigation affordance in the form body. Users can still rely on sidebar navigation or browser back, but that is weak guidance for a customized form that now behaves more like a dedicated screen than a simple default admin form.

The missing navigation is localized to `src/resources/led-products/index.tsx`. The current import page already uses an explicit "Quay lại" action, which establishes a local precedent for screen-level navigation in this resource. The most pragmatic approach is to add the same level of explicitness to the create/edit pages without redesigning the global React Admin app shell.

## Goals / Non-Goals

**Goals:**
- Add an obvious back action on LED product create/edit screens.
- Provide lightweight context showing that the user is inside the LED product flow.
- Keep the navigation pattern local to the `led-products` resource and compatible with the existing custom form layout.

**Non-Goals:**
- Do not redesign the global app bar, sidebar, or React Admin navigation shell.
- Do not alter form persistence, validation, or field structure.
- Do not add a full routing framework or complex breadcrumb system across the whole app.

## Decisions

### 1. Add a local page header inside the LED product form screen
- Decision: render a small header above the form content with a back action and page title/context.
- Rationale: the page already uses a custom body layout, so a local header is the least invasive place to add navigation without needing global shell customization.
- Alternatives considered:
  - Rely on browser back or sidebar only. Rejected because it leaves the custom page feeling disconnected and is exactly the usability issue being addressed.
  - Customize React Admin global titles/actions for all resources. Rejected because the need is currently specific to the LED product form and would broaden scope unnecessarily.

### 2. Route the back action directly to `/led-products`
- Decision: use the existing resource list route as the back destination.
- Rationale: users entering create/edit from the product list expect to return there, and that route already exists as the canonical index page.
- Alternatives considered:
  - Use history back semantics. Rejected because it is less predictable when users arrive from different paths.

### 3. Keep navigation lightweight rather than full breadcrumb infrastructure
- Decision: use a concise contextual header such as "Cấu hình sản phẩm / Tạo mới" or "Cấu hình sản phẩm / <model>" plus a back button.
- Rationale: this provides orientation without introducing unnecessary UI complexity.
- Alternatives considered:
  - Add a full breadcrumb component. Rejected for now because there is no evidence the rest of the app needs it yet.

## Risks / Trade-offs

- [Local header may duplicate some title context already present in the admin shell] → Mitigation: keep the header visually lightweight and directly tied to back navigation.
- [Edit pages may need record-aware titles] → Mitigation: allow the contextual label to fall back gracefully if the current record title is not immediately available.
- [Pattern divergence from simpler resource forms] → Mitigation: limit this change to the `led-products` resource, which already uses a more customized form than other resources.

## Migration Plan

No migration is required. This is a UI-only enhancement to page navigation.

Rollback is straightforward: remove the local header/back action from the LED product create/edit screens.

## Open Questions

- None. The missing navigation affordance and target destination are already clear from the current resource structure.
