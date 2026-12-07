# Frontend redesign research

Accessed: 2026-12-07. Local references: `docs/design-references/` (user-supplied screenshots: card-based profile page, email editor with personalization tokens).

## References
- Mapped (https://mpped.com/, https://mpped.com/faq) — sequential journey: background → resume → facts → ranked people → email review → approve → track. Adopt sequence, not branding. Authenticated UI inaccessible publicly; not invented.
- Linear (https://linear.app/) — sidebar, Cmd+K, density, hover/selection, keyboard focus. Adopt command menu + sidebar.
- Attio (https://attio.com/) — people-first records, detail panels, list/table CRM. Adopt founder-first cards + outreach table.
- Vercel Geist (https://vercel.com/geist/introduction) — tokens, typography hierarchy, surface/border discipline. Adopt token discipline; keep warm palette, not monochrome.
- shadcn/ui dashboard blocks (https://ui.shadcn.com/blocks/dashboard) — compose existing Button/Card/Badge/Input etc. No whole template installed.
- Vercel Web Interface Guidelines (https://vercel.com/design/guidelines) — focus visible, labels, touch targets, empty states, semantic HTML.
- Motion for React (https://motion.dev/docs/react) — considered; not added. CSS transitions + `prefers-reduced-motion` suffice; avoids dependency for subtle fades. Deliberately avoid: animation showcase, parallax, confetti, purple gradients, glassmorphism, fake charts/search.

## Aagaz direction
Warm Editorial SaaS: background `#F5F3ED`, surface `#FFFFFF`, primary `#244C3D`, secondary `#8FA28B`, highlight `#C99B55`, foreground `#202820`, muted `#77776D`, border `#E5E2D8`, success `#387A56`, warning `#B17D32`, danger `#B34B46`. Geist kept. Sidebar shell, Ctrl/Cmd+K command menu, founder-first Discover, contextual email editor, CRM tracker.

## Dependencies
None added. Justification: existing shadcn/Tailwind/sonner/lucide cover needs; Motion not justified for 220ms fade.
