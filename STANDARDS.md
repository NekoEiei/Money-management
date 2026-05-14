# Neon Street Money — Coding & Theme Standards

> **เอกสารนี้คือ Single Source of Truth สำหรับ AI Assistants และ Developers**
> ทุกการแก้ไข/เพิ่มฟีเจอร์ในโปรเจกต์นี้ต้องอ้างอิงและปฏิบัติตามมาตรฐานนี้
> ห้ามหลุดจากมาตรฐานเด็ดขาด หากต้องเปลี่ยน ให้แก้ไฟล์นี้ก่อนเสมอ

---

## 0. AI Pre-flight Checklist (อ่านก่อนทำงานทุกครั้ง)

ก่อนเขียนหรือแก้ไขโค้ดใดๆ AI ต้อง:

1. ✅ อ่าน [project_guide.md](project_guide.md) เพื่อเข้าใจ Brand Vision
2. ✅ อ่านไฟล์นี้ทั้งฉบับ
3. ✅ ตรวจสอบว่าการแก้ไขสอดคล้องกับ **Design Tokens** (§2) และ **Code Conventions** (§3)
4. ✅ ใช้ helper ที่มีอยู่แล้ว (`lib/validation.ts`, `lib/db.ts`, `lib/auth.ts`) — ห้ามเขียนซ้ำ
5. ✅ ทุก API route ใหม่ต้องมี: auth check → input validation → ownership check → query → typed response
6. ✅ ห้ามใช้ `any` ใน type ใหม่ (legacy code ที่ใช้ `any` ค่อยๆ ทยอยแก้)
7. ✅ ห้าม hardcode `JWT_SECRET`, DB credentials, หรือ secret ใดๆ
8. ✅ ตอบ user เป็นภาษาไทยเป็นค่าเริ่มต้น (เว้นแต่ user ใช้อังกฤษ)

---

## 1. Brand Identity

- **ชื่อโปรเจกต์**: Neon Street Money
- **Theme**: Dark Mode เท่านั้น (ห้ามทำ light mode จนกว่าจะมีการอนุมัติ)
- **Vibe**: Modern Street Neon — high-energy, premium, urban, futuristic
- **ภาษา UI**: ไทยเป็นหลัก, อังกฤษได้สำหรับ technical labels (Dashboard, Budgets, Goals)
- **Currency**: บาท (THB) — แสดงด้วย `Intl.NumberFormat('th-TH')`

---

## 2. Design Tokens (บังคับใช้)

ห้าม hardcode สีหรือค่าใดๆ — ใช้ CSS variable เท่านั้น ค่าทั้งหมดอยู่ใน `app/globals.css`

### 2.1 Color Palette

| Token | Value | ใช้กับ |
| --- | --- | --- |
| `--color-neon-purple` | `#bc13fe` | Primary accent, CTA, active state |
| `--color-neon-purple-light` | `#d883ff` | Hover, highlight |
| `--color-neon-purple-dim` | (semi-transparent) | Subtle background tint |
| `--color-bg-deep` | `#0a0a0c` | Page background |
| `--color-bg-surface` | `#16161a` | Card, modal, dropdown |
| `--color-bg-glass` | `rgba(22, 22, 26, 0.7)` | Glassmorphism surface |
| `--color-text-main` | `#ffffff` | Primary text |
| `--color-text-dim` | `#9ea3b0` | Secondary text, labels, hints |
| `--color-glow` | `rgba(188, 19, 254, 0.5)` | Box-shadow, text-shadow glow |

**Semantic colors** (ใช้กับสถานะเท่านั้น):
- Income / Success: `#10b981`
- Expense / Danger: `#ef4444`
- Warning: `#f59e0b`
- Info: `#06b6d4`

### 2.2 Typography

- **Sans-serif หลัก**: `Inter`, `Outfit`, fallback `system-ui`
- **Monospace** (ตัวเลข, code): `JetBrains Mono`, `Fira Code`
- **Heading**: weight 600–800
- **Body**: weight 400
- **Numeric/Amount**: ใช้ monospace + `font-variant-numeric: tabular-nums`

### 2.3 Spacing & Radius

- **Spacing scale**: `0.25rem, 0.5rem, 0.75rem, 1rem, 1.5rem, 2rem, 3rem`
- **Card/Section padding**: ขั้นต่ำ `1.5rem`
- **Border radius**:
  - `--radius-sm`: 8px (chip, badge, button)
  - `--radius-md`: 12px (card, input)
  - `--radius-lg`: 16px (modal, large surface)

### 2.4 Effects

- **Glassmorphism**: `backdrop-filter: blur(12px) saturate(180%); border: 1px solid rgba(255,255,255,0.1)`
- **Neon glow (hover/active)**: `box-shadow: 0 0 15px var(--color-glow)`
- **Transition**: `300ms cubic-bezier(0.4, 0, 0.2, 1)` สำหรับทุก interactive state
- **Hover micro-animation**: `transform: translateY(-2px)` หรือ `scale(1.02)`

### 2.5 Iconography

- **ใช้ `lucide-react` เท่านั้น** — ห้ามผสม emoji icon ใน UI ใหม่
- ขนาดมาตรฐาน: 14, 16, 18, 20, 24
- ใน DB เก็บเป็นชื่อ Lucide (PascalCase) เช่น `Briefcase`, `Wallet`
- Render ผ่าน `<LucideIcon name="..." />` ในไฟล์ [components/LucideIcon.tsx](components/LucideIcon.tsx)

---

## 3. Code Conventions

### 3.1 Project Structure

```
app/
  (auth)/          ← unauthenticated pages
  (dashboard)/     ← authenticated pages, ใช้ shared layout
  api/<resource>/  ← REST endpoint, ใช้ route.ts
components/        ← reusable UI, PascalCase
  charts/          ← chart-specific components
lib/               ← server utilities (db, auth, validation, rate-limit)
scripts/           ← SQL migrations, seed scripts
```

### 3.2 Naming

- **Components / Files**: `PascalCase.tsx` (e.g. `BudgetModal.tsx`)
- **Hooks / utilities**: `camelCase.ts`
- **API routes**: lowercase `route.ts`
- **DB columns**: `snake_case`
- **JS/TS variables**: `camelCase`
- **CSS classes**: `kebab-case` (e.g. `chart-card-title`)

### 3.3 TypeScript

- **ห้ามใช้ `any`** ใน code ใหม่ — ใช้ `unknown` + narrow หรือประกาศ type ชัดเจน
- ประกาศ shared type ใน `types/index.ts` (ถ้ายังไม่มี ให้สร้าง)
- API response: ทุก route ต้อง return `NextResponse.json(...)` พร้อมเช็ค error shape คงที่ `{ error: string }`

### 3.4 API Route Pattern (บังคับใช้กับทุก route)

```ts
import { NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth'
import { ValidationError, parsePositiveAmount, /*...*/ } from '@/lib/validation'

export async function POST(request: Request) {
  try {
    // 1. AuthN
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    // 2. Parse + validate input
    const body = await request.json()
    const amount = parsePositiveAmount(body.amount)
    // ...

    // 3. AuthZ — verify ownership of any referenced resource
    await assertCategoryOwnership(categoryId, session.userId)

    // 4. Execute (parameterized query เท่านั้น — ห้าม string concat)
    await query('INSERT INTO ... VALUES (?, ?)', [session.userId, amount])

    // 5. Response
    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    console.error('Error in <route>:', error)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
```

**Rules**:
- ❌ ห้าม SQL string concatenation — ใช้ `?` placeholder เสมอ
- ❌ ห้าม return raw DB error ไปยัง client (log ฝั่ง server แล้วส่ง generic message)
- ✅ ทุก endpoint ที่แก้ข้อมูล (POST/PATCH/PUT/DELETE) ต้อง verify ownership ของ resource ที่อ้างถึง
- ✅ Endpoint ที่ระบุ id ใน path (`[id]`) ต้องเช็ค `affectedRows === 0 → 404`

### 3.5 Database

- **Connection pool** ผ่าน `lib/db.ts` เท่านั้น — ห้ามสร้าง connection เอง
- **Query helper**: `query<T>(sql, params)` — generic T เป็น row shape
- **Timezone**: pool ใช้ `+07:00` (Asia/Bangkok) — เก็บ `DATE` ใน DB เป็น YYYY-MM-DD
- **Migrations**: เพิ่มไฟล์ `scripts/update-schema-vN.sql` (ห้ามแก้ไฟล์เดิม) ตั้งชื่อตามลำดับเวอร์ชัน
- **Money columns**: ใช้ `DECIMAL(15,2)` เสมอ — ห้ามใช้ `FLOAT`/`DOUBLE`

### 3.6 Styling

- ใช้ **CSS variables + class** ใน `app/globals.css` เป็นหลัก
- ❌ หลีกเลี่ยง inline `style={{...}}` ในงานใหม่ ยกเว้นค่าที่ dynamic จริงๆ (เช่น progress bar width)
- ❌ ห้าม hardcode สี hex ใน component — อ้าง CSS variable
- ✅ ใช้ utility class ที่มีอยู่ก่อน (`.card`, `.btn`, `.badge`, `.summary-grid`) — เพิ่มใหม่เมื่อจำเป็น

### 3.7 React

- Server Components เป็นค่าเริ่มต้น — เพิ่ม `'use client'` เมื่อต้องการ state/effect/handler เท่านั้น
- Data fetching จาก client: ใช้ `fetch` ไป `/api/*` พร้อม `credentials` (cookie ส่งอัตโนมัติ)
- Loading state: ใช้ skeleton หรือ spinner ที่ใช้ CSS class `.spinner` ที่มีอยู่
- Error state: แสดงข้อความเป็นภาษาไทย ใช้ token `--color-text-dim`

### 3.8 Comments

- ค่าเริ่มต้น: **ไม่เขียน comment**
- เขียนเฉพาะเมื่ออธิบาย **WHY** ที่ไม่ชัดจากโค้ด (ข้อจำกัด, workaround, business rule)
- ห้ามเขียน comment อธิบาย **WHAT** (ให้ตั้งชื่อตัวแปร/ฟังก์ชันให้ดีแทน)

---

## 4. Security (บังคับใช้)

### 4.1 Secrets

- ❌ ห้าม hardcode JWT secret, DB password, API key ในโค้ดเด็ดขาด
- ✅ ทุก secret อ่านจาก `process.env.*` และ throw error เมื่อไม่มี (ดู `lib/auth.ts`, `lib/db.ts`)
- ✅ `JWT_SECRET` ต้องยาว ≥ 32 ตัวอักษร และสุ่มจริง

### 4.2 Authentication & Authorization

- ทุก API route (ยกเว้น `/api/auth/login`) ต้องเรียก `getServerSession()` และเช็ค `!session → 401`
- ทุก mutation ที่อ้างถึง resource ของ user อื่นได้ (category_id, goal_id, ฯลฯ) ต้องใช้ `assertCategoryOwnership` หรือเทียบเท่า
- ทุก `UPDATE`/`DELETE` ต้องมี `WHERE user_id = ?` และเช็ค `affectedRows`

### 4.3 Input Validation

- ทุก input จาก client ต้องผ่าน helper ใน `lib/validation.ts`:
  - `parsePositiveAmount`, `parseNonNegativeAmount` — สำหรับเงิน
  - `parseTransactionType` — enum income/expense
  - `parseFrequency` — enum recurring
  - `parseDateString` — YYYY-MM-DD
  - `parseId` — positive integer
  - `parseString` — string พร้อม trim + maxLen
- ❌ ห้าม trust ค่า `category_id`, `amount`, `type` จาก client โดยตรง

### 4.4 Rate Limiting

- Login endpoint: 5 ครั้ง/อีเมล/15 นาที, 10 ครั้ง/IP/15 นาที (ดู `lib/rate-limit.ts`)
- เพิ่ม rate limit ทุกครั้งที่สร้าง endpoint ที่เสี่ยง brute force หรือ abuse

### 4.5 Cookies

- `auth_token`: `httpOnly: true`, `sameSite: 'lax'`, `secure` ใน production, `maxAge: 7 days`

---

## 5. Performance

- เพิ่ม DB index เมื่อสร้าง query ใหม่ที่ filter หรือ sort คอลัมน์ที่ไม่ได้ index
- หลีกเลี่ยง N+1 query — ใช้ JOIN
- Image: ใช้ `next/image` พร้อมระบุ width/height
- Charts: lazy-load ด้วย dynamic import ถ้า payload ใหญ่

---

## 6. Definition of Done (Checklist สำหรับทุก PR)

- [ ] โค้ดสอดคล้องกับ §2 Design Tokens (ไม่มี hex hardcode)
- [ ] API route ตามแม่แบบใน §3.4 (auth + validation + ownership)
- [ ] ไม่มี `any` ใหม่
- [ ] ไม่มี secret hardcode
- [ ] ทุก DB column money ใช้ DECIMAL(15,2)
- [ ] ทดสอบ flow บน browser อย่างน้อย 1 รอบ (golden path + error case)
- [ ] ไม่มี console.log ค้าง (console.error ใช้ได้สำหรับ logging จริง)
- [ ] ภาษา UI = ไทย, label เทคนิคที่เป็นอังกฤษได้

---

## 7. แก้ไขมาตรฐานนี้

หากต้องเปลี่ยน convention ใดๆ:
1. แก้ไฟล์นี้ก่อน
2. อธิบายเหตุผลใน commit message
3. ถ้ามี code legacy ที่ขัดมาตรฐานใหม่ ให้สร้าง issue/TODO list การ migrate
