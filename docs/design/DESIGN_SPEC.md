# TokenPulse Design Constitution: Dark Obsidian Financial Telemetry

**Status: LOCKED.** Reference language: Linear and Resend. Source: `../ARCHITECTURE_BRIEF.md`. Values live in `tokens.css`.

## 1. Principles
1. **The number is the interface.** Money, margin and tokens get the strongest hierarchy.
2. **One flat plane.** Separate with 1px rails and spacing. Never nest cards.
3. **Color means finance.** Emerald, amber and coral are never decoration.
4. **Instant and honest.** Outputs update in place. Show assumptions beside results.

## 2. Color
| Token | Hex | Use |
|---|---|---|
| `--tp-canvas` | `#090A0C` | Page |
| `--tp-panel` | `#111317` | Control rail, table head |
| `--tp-active` | `#161920` | Hover, selected |
| `--tp-rail` | `#22262E` | Structural hairlines |
| `--tp-control` | `#5A6272` | Input, toggle and slider boundaries (>=3:1) |
| `--tp-ink` | `#F2F4F7` | Primary text, CTA fill, focus ring |
| `--tp-ink-2` | `#9CA3AF` | Body secondary |
| `--tp-muted` | `#8C95A6` | Micro-labels (about 6.5:1 on canvas) |
| `--tp-emerald` | `#34D399` | Savings, free, healthy margin |
| `--tp-amber` | `#F59E0B` | Watch, moderate burn |
| `--tp-coral` | `#F87171` | Negative margin, burn alert |

`#8C95A6` replaces the brief's `#7E8694`.

### Margin thresholds (proposed default, tune in one place)
| Gross margin | State | Label |
|---|---|---|
| >= 70% | emerald | Healthy / 健康 |
| 40% to <70% | amber | Watch / 关注 |
| < 40% | coral | Burn alert / 消耗预警 |

Always pair color with a text label or sign. If SaaS price is 0, show `—`, not a margin.

## 3. Type
- **Inter**: UI and headings, tracking `-0.03em` on headings.
- **JetBrains Mono** with `tabular-nums`: every price, percentage, token count and micro-label.
- Scale: 11 label, 13 data, 14 body, 18 section, 28 KPI, 40 lead KPI.
- Chinese falls back to PingFang SC. Drop negative tracking and uppercase under `:lang(zh)`.
- Format: `$12,480`, `$0.42/user`, `84.2%`, `128k`, `$0.150 /1M`. Negative: `−$310`.

## 4. Layout
- Max width 1280px. 4px spacing base. Radius 6px for controls, 0 for structural regions.
- Order: top bar, KPI strip, simulator (320px control rail + results), routing bar, model explorer.
- KPI strip: Monthly Bill (lead), Cost/Active User, Gross Margin, Savings vs Flagship. Cells divided by rails, not boxed. The cheapest capable model is named under Savings.
- At <=900px the control rail stacks above results. At <=640px KPIs become 2 columns with the lead spanning both, and tables become labeled rows.

## 5. Components
- **Primary CTA**: `#F2F4F7` fill, `#090A0C` text. One per view. Other buttons are outlined.
- **Range slider**: label left, live mono value right, 2px track, 16px square-round thumb, 44px hit area.
- **Segmented preset**: joined segments, selected uses active surface and ink. Use `aria-pressed`. Editing any value clears the selection.
- **Cost table**: right-aligned numerics, sticky head, one emerald `BEST` tag on the cheapest qualifying row, `aria-sort` on sorted headers.
- **Routing split bar**: 8px, cheap model in emerald, frontier escalation in ink, 2px gap, with a text legend showing % and $ for each.
- **Sponsor and partner links**: flat rows with a visible `Sponsored` label. Never styled as data.

## 6. Motion and accessibility
- 120ms color transitions only. No count-up numbers, no glow, no pulse. Respect reduced motion.
- 2px ink focus ring. Touch targets >=44px on coarse pointers.
- Announce recalculated totals with one polite live region, debounced.

## 7. Banned
Purple or any glow, gradients, drop shadows, cards inside cards, colorful icon stickers, emoji as UI icons, color-only status, proportional digits in data.
