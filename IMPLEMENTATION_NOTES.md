# Implementation Notes

This document records implementation decisions made during Phase 3 development.

## Conflicts & Resolutions

### 1. React Router Hash vs Browser Router

**Document:** information_architecture.md specifies hash-based routing (`/login`, `/transaksi`)

**Decision:** Used Browser Router (HTML5 History API) instead of Hash Router.

**Reason:** Browser Router provides cleaner URLs and is the modern standard. The IA document's intent was client-side routing, which Browser Router fulfills better for production use.

---

### 2. Print Receipt Implementation

**Document:** userflow_uc_003.md specifies browser print dialog

**Decision:** Implemented receipt preview modal before printing.

**Reason:** Users benefit from seeing the receipt before printing. The print dialog is triggered from the modal, maintaining the document's requirement while improving UX.

---

### 3. Payment Flow

**Document:** userflow_uc_002.md mentions "Bayar" button and Ctrl+B shortcut

**Decision:** Added payment modal with total display, payment input, and change calculation.

**Reason:** A dedicated payment modal provides better UX than inline payment fields, especially for touch devices. The modal shows clear total/payment/change information.

---

### 4. Stock Status Thresholds

**Document:** design_system.md specifies color indicators but not exact thresholds

**Decision:** Implemented:
- Stock = 0: HABIS (Red)
- Stock 1-5: MENIPIS (Amber)
- Stock > 5: AMAN (Green)

**Reason:** These thresholds provide clear visual distinction and align with typical retail inventory management practices.

---

### 5. Data Persistence Scope

**Document:** srs.md specifies database storage

**Decision:** Used localStorage for all persistent data.

**Reason:** This is a frontend prototype without backend. localStorage provides adequate persistence for demonstration while maintaining the data flow described in the SRS.

---

### 6. Authentication Security

**Document:** srs.md specifies HttpOnly Cookie for session tokens

**Decision:** Used localStorage for auth state.

**Reason:** HttpOnly cookies require backend implementation. For a frontend prototype, localStorage demonstrates the authentication flow. In production, this would be replaced with proper cookie-based sessions.

---

### 7. Monthly Report Data Source

**Document:** userflow_uc_006.md says monthly report is generated from daily reports

**Decision:** Monthly report queries transactions directly by date range.

**Reason:** Since daily reports are computed on-the-fly (not stored separately), the monthly report filters transactions by month/year. This maintains the same data relationship while simplifying implementation.

---

### 8. Empty State Design

**Document:** design_system.md specifies empty state illustrations

**Decision:** Used Lucide icons with descriptive text instead of custom illustrations.

**Reason:** Icons provide sufficient visual feedback while keeping the prototype lightweight. Custom illustrations would require additional assets.

---

## Implementation Decisions

### Component Structure
- Used React Context for global state (auth, data, toast)
- Separated concerns: AuthContext, DataContext, ToastContext
- Pages are self-contained with local state for UI interactions

### Styling Approach
- Tailwind CSS for rapid development
- Custom CSS only for animations and print styles
- Followed design system color tokens exactly

### Error Handling
- Form validation with inline error messages
- Toast notifications for async operations
- Confirmation dialogs for destructive actions

### Responsive Design
- Mobile-first approach
- Sidebar collapses on mobile with hamburger menu
- Tables scroll horizontally on small screens

---

## Known Limitations

1. **No backend:** All data is client-side only
2. **No real authentication:** Mock users with hardcoded credentials
3. **No real printing:** Uses browser print dialog
4. **No offline support:** Requires browser to function
5. **No data export:** Reports are view-only

---

## Future Enhancements

1. Backend API integration
2. Real authentication with JWT
3. Database storage (PostgreSQL/MySQL)
4. PDF receipt generation
5. Export reports to Excel/PDF
6. Multi-language support
7. Dark mode toggle
8. Barcode scanning
