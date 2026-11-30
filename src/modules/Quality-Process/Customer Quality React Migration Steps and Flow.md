# Customer Quality React Migration: Steps and Flow

Base path: `src/modules/Quality-Process/modules/Customer-Quality/`

## Flow: har step ka same rhythm

1. Ek step ki files di jati hain (path + code block).
2. Aap files banate ho aur `npm run dev` chalate ho.
3. Us step ka test checklist pass karte ho.
4. Phir hi agla step.

Ek step me ek hi cheez hogi, taaki kuch toote to pata chale kahan.

## Steps

### Step 0: Setup check (code nahi, sirf check)

- `.env` me `VITE_PROXY_TARGET` aur `VITE_API_PREFIX=/bpmn` set karo.
- Browser me login karo, phir dev me kisi ek `/bpmn/qlPro/...` endpoint ko hit karo.
- Dekhna hai ki session cookie ja rahi hai ya nahi. `addActionCA_qp` session maangta hai, isliye ye pehle test karna zaroori hai.
- 2 missing endpoints (`addmembr`, `batch_detail`) aur `/qlProAudit` ka decision (dead ya zaroori) bhi yahin lena hai.

### Step 1: Foundation

- `constants/customerQualityConstants.js`
- `services/` me 10 API files: `complaintApi`, `teamApi`, `batchApi`, `actionApi`, `rcaApi`, `fileApi`, `approvalApi`, `authorityApi`, `dashboardApi`, `reportApi`. Sab `apiClient` use karengi.
- `context/CustomerQualityContext.jsx`
- Test: browser console se ek service call karke data aana dekhna.

### Step 2: Routes aur legacy redirects

- `routes/CustomerQualityRoutes.jsx`, `index.js`
- `QualityProcessRoutes.jsx` me `CustomerQualityPlaceholder` ki jagah ye route lagana.
- Legacy URLs (`/quality_process`, `/appr_noti`, `/pro_report_display` etc.) ke redirects `RedirectWithSearch` se. Email links tabhi chalenge.
- Test: `?status=...&ncp=...` redirect ke baad bachte hain ya nahi.

### Step 3: Form controls (`components/ui/form/`)

- `FormField`, `SelectInput` (`react-select`), `DatePicker`, `FileUpload`, `RichTextEditor` (`react-quill-new`), `ChartCard`.
- Libraries yahin install hongi.

### Step 4: ComplaintStatusPage (pehla real page)

- Tabs: Pending, Completed, Authority, Closure, Plant Closure.
- `ComplaintTable`, dashboard charts, plant filter.
- Test: legacy `/customer_quality` ke saath same data compare karo.

### Step 5: ApprovalNotiPage (`appr_noti`)

### Step 6: ComplaintFormPage

- 4 variants: `pg`, `upload`, `src`, `upload-view`.
- Pehle in 3 pages ke business flow ka jawab chahiye.

### Step 7: EightDFormPage (sabse bada)

- 7a: `EightDStepper`, D1, D2, D3 (`ActionTable`, trigger mail)
- 7b: D4 Fishbone, SFA, RootCause (`WhyAnalysisTable`)
- 7c: D5, D6, D7a, D7b (`FileSection`)
- 7d: ProblemAwareness aur Closure (`ApprovalPanel`)
- Har sub-step ke baad legacy ke saath behavior compare.

### Step 8: ReportPage aur PPT export

- ReportPage (with8D / without8D) aur PPT export (`pptxgenjs`).

### Step 9: Regression

- Legacy email links end-to-end test.
- Role-wise permissions (`usePermissions`).
- 3 layer rule check.

## Rules jo har step me follow honge

- Component me URL hardcode nahi, sirf `services/*Api.js`.
- Colors sirf tokens se, hardcoded hex nahi.
- DOM `disabled` ki jagah props aur state.
- Behavior pehle legacy jaisa, redesign baad me.
- `Quality-Process/components/ui` ka API Step 3 ke baad freeze.

## Aage ke liye chahiye

1. Step 0 ka result: session cookie `/bpmn/qlPro/...` par chali ya nahi.
2. Missing endpoints (`addmembr`, `batch_detail`) ka decision.
3. Step 1 ek saath 10 service files me, ya pehle sirf `complaintApi` aur `dashboardApi` (jo Step 4 ko chahiye)? Suggestion: pehle sirf Step 4 ke liye zaroori services, taaki jaldi pehla page dikhe aur galti jaldi pakdi jaye.
