# Kinema UI

Animated, accessible React components for shadcn/ui projects. Tailwind v4, Radix and Motion.
You install them with the shadcn CLI and the source lands in your project, so it's yours to change.

**Docs and live playgrounds: https://kinemaui.com**

## Install

In a project set up with shadcn and Tailwind v4:

```bash
npx shadcn@latest add @kinema/button
npx shadcn@latest add @kinema/combobox @kinema/command @kinema/sortable-list
```

Kinema is listed in the official shadcn registry directory, so no setup is needed. On an older CLI, use `npx shadcn@latest` or install by URL: `https://kinemaui.com/r/button.json`.

To add the registry to your project once: `npx shadcn@latest registry add @kinema`

## What's free here

167 components: Button, Input, Textarea, Label, Checkbox, Switch, Radio group, Tabs, Segmented control, Dialog, Sheet, Popover, Tooltip, Dropdown menu, Select, Accordion, Slider, Toast, Badge, Avatar, Skeleton, Card, Sortable list, Command palette, Combobox, OTP input, Progress, Alert, Hover card, Toggle group, Pagination, Breadcrumb, Stepper, Liquid tabs, Scrub chart, Activity heatmap, Scrub input, Hold to confirm, Streaming text, Gooey menu, Magnetic button, Text morph, Timeline scrubber, Reaction bar, Token meter, Funnel chart, Line chart, Range histogram, Waffle chart, Slope chart, Image compare, Pull to refresh, Spotlight grid, Fling marquee, Tag input, Star rating, Like button, Password strength, Accordion cards, Emoji picker, Quantity stepper, Timezone slider, Color palette, JSON viewer, Terminal, Resizable panels, Flip card, Carousel, Typing indicator, Text scramble, Elastic string, Pomodoro timer, Prompt chips, Model picker, Date range picker, Markdown editor, Form wizard, Dual range slider, Currency converter, Phone input, Faceted filter, Inline edit, Day night toggle, Copy button, Countdown, Upload queue, Activity rings, Citation hover, Slash command, Uptime bars, Circular text, Booking slots, Mood slider, Bottom tab bar, Avatar stack, Segmented progress, Keyboard shortcut, Rating bars, Sparkline card, Chip group, Expanding search, Announcement bar, Scroll progress, Text reveal, Image stack, Variant picker, Progress circle, Timeline, Message bubble, Cookie consent, Pricing toggle, Color swatch, Split button, Time picker, Password input, Number field, Money input, Color input, URL input, Code tabs, Status badge, Loaders, Empty state, Border beam, Aurora background, Dot grid background, Starfield, Ripple button, Word rotate, Typewriter, Highlight text, Speed dial, Masonry grid, Infinite list, Swipe tabs, Onboarding checklist, Attachment chips, AI status, Collapsible sidebar, Table of contents, Confirm popover, Zoomable image, Success check, Avatar upload, Morph switch, Count up, Share menu, Feedback widget, Back to top, Notification badge, Progress button, Skeleton loader, Search list, Tilt card, Shiny text, Secret field, Animated list, Source cards, Response feedback, Suggested replies, Generate button, Prompt enhancer, Context chips, Usage meter, Voice message, LLM cost calculator, Chat history.

55 sections: Navbar, Hero with product window, Bento features, Feature grid, FAQ, Call to action, Footer, Logo marquee, Auto-advancing features, Plan comparison, Changelog, Newsletter, Contact form, Blog grid, Quote wall, Flip pricing, Searchable FAQ, Big wordmark footer, Passwordless sign-in, Team members, API keys, Support chat widget, Launch countdown hero, Playable features, Seat-based pricing, Goal rings, Install command, How it works, Badge logo cloud, Status block, Booking, Sign-up wizard, Edit-in-place profile, Shop results, Upload area, Comment thread, Site header kit, Filterable changelog, Product reviews, Long-read article, First-run workspace, Rotating word hero, Counting stats, Newsletter footer, Account preferences, FAQ with feedback, Masonry portfolio, Loading to live, API credentials, Tilting trip cards, Launch announcement, Empty state, Sign in, Forgot password, Prompt box.

Every animation shares one set of springs, so you can retune the whole library with
`<KinemaMotion speed bounce>`, and everything respects Reduce Motion.

## Kinema Pro

Advanced components (date range picker, file upload, mention input, tree view, animated number),
app sections and full page templates are part of Kinema Pro: https://kinemaui.com/pricing

## Layout

- `registry/kinema/ui` components
- `registry/kinema/sections` sections
- `registry/kinema/hooks` shared hooks
- `lib/motion.ts` the motion presets
- `registry.json` the shadcn registry definition (build with `npx shadcn build`)

## Licence

MIT. See [LICENSE](./LICENSE).
