# ArcSub — Light Theme Redesign

> Giữ design ban đầu, chỉ đổi sang màu sáng + đơn giản hóa

---

## Thay đổi chính

### 🎨 Color Palette

**From Dark → Light:**
```
Background:     #0a0a0a → #FFFFFF (white)
Surface:        #1a1a1a → #F8F9FA (light gray)
Border:         #333333 → #E5E7EB (subtle gray)
Text Primary:   #EDEDED → #1F2937 (dark gray)
Text Secondary: #9CA3AF → #6B7280 (medium gray)
Primary:        #6366F1 (indigo) → #4F46E5 (slightly darker indigo for contrast)
Success:        #10B981 (keep)
Error:          #EF4444 (keep)
```

### 📐 Layout
- Giữ nguyên structure hiện tại
- Giữ nguyên spacing, typography
- Chỉ đổi màu sắc

### 🎯 Principles
- **Sáng**: White background, light surfaces
- **Đơn giản**: Minimal shadows, clean borders
- **Tiện lợi**: High contrast, easy to read

---

## Implementation

Chỉ cần update `globals.css`:

```css
:root {
  --foreground: #1F2937;
  --background: #FFFFFF;
  --surface: #F8F9FA;
  --border: #E5E7EB;
  --text-secondary: #6B7280;
  --primary: #4F46E5;
  --primary-hover: #4338CA;
  --success: #10B981;
  --error: #EF4444;
}

body {
  color: var(--foreground);
  background: var(--background);
}

/* Update all dark backgrounds */
.bg-gray-900 → background: var(--surface);
.border-gray-800 → border-color: var(--border);
.text-gray-400 → color: var(--text-secondary);
```

---

## Before & After

### Navigation
**Before:** Dark bg, light text
**After:** White bg, dark text, subtle bottom border

### Cards
**Before:** Dark bg (#1a1a1a), purple border
**After:** Light bg (#F8F9FA), gray border, subtle shadow

### Buttons
**Before:** Indigo on dark
**After:** Darker indigo on light (better contrast)

### Forms
**Before:** Dark inputs
**After:** Light inputs with gray border

---

Bạn muốn tôi implement ngay không?
