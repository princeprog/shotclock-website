# Public website design

Shotclock’s public website uses shadcn/ui (Radix Nova) and locally hosted Geist. Shared controls live in `components/ui`. The website uses white surfaces, fine neutral borders and dark type. Orange identifies the Shotclock mark and the selected season preview.

## Landing page

The layout adapts three free Shadcnblocks designs.

- The headline and wide preview follow [Hero 45](https://www.shadcnblocks.com/block/hero45). The three controls switch the court photo and the corresponding results, standings or schedule from the first published league. Visitors can select a view with a pointer, touch or keyboard.
- The organizer tools follow [Feature 13](https://www.shadcnblocks.com/block/feature13). Each card pairs a task with an image and a short description that links to organizer registration.
- Frequently asked questions use the [FAQ 1](https://www.shadcnblocks.com/block/faq1) registry block and its Radix single-open accordion.

Basketball photos illustrate the sport. League names, records, rankings, times and scores come from the public API.

## Directory and season pages

League search uses a labelled input and a submit button. A search result links to a published season. Season navigation preserves the selected division. Data tables use aligned numeric columns, row headers and local horizontal scrolling on narrow screens. Followed teams retain their star and tinted row.

Use semantic shadcn colors for controls and table text. Respect reduced-motion preferences, keep focus indicators visible and use tabular numerals for times, scores and records.
