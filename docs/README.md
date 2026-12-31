# Cosmos documentation

The user documentation of `@sckyzo/cosmos-theme`, `@sckyzo/cosmos-react` and
`@sckyzo/cosmos-charts`. The [Storybook](https://sckyzo.github.io/cosmos/) shows every component
live, and the [props reference](api/README.md) lists the props of each; these pages cover the
setup, and what the props alone do not explain.

## Start here

- [Getting started](getting-started.md): requirements, install, the CSS setup explained, a first
  component, and recipes for Vite and Next.js (App Router).

## Guides

- [Appearance](guides/appearance.md): the themes, accents, fonts, text size, density, corner radius
  and reading direction; `applyAppearance`, `AppearanceSettings`, `AppearanceMenu` and
  `Customizer`; the theme without Tailwind.
- [Tokens and focus](guides/tokens.md): the design tokens, and the focus utilities for your own
  controls.
- [Charts](guides/charts.md): install `@sckyzo/cosmos-charts`, how the colors follow the theme,
  and the charts it ships.
- [Optional entries](guides/optional-entries.md): `@sckyzo/cosmos-react/code`, `/editor`, `/map`
  and `/qr`, with their optional peer dependencies.
- [Right to left](guides/right-to-left.md): what to set, what mirrors, and what stays as it is.
- [Refs and routing](guides/refs-and-routing.md): `ref` as a prop, and sending the links of the
  components through your router.
- [Translating](guides/translating.md): `LabelsProvider`, for the text the components write, the
  French dictionary that ships with the packages, and `LanguageMenu`, to switch languages.

## Components

Notes on the larger components, one page per Storybook group. Each section links to its
Storybook page.

| Page                                             | Holds                                                                                                                                                                                                     |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Atoms](components/atoms.md)                     | `Button`                                                                                                                                                                                                  |
| [Actions](components/actions.md)                 | `IconButton`                                                                                                                                                                                              |
| [Overlays](components/overlays.md)               | `Modal` and `ConfirmationModal`, `Drawer`, `Popover`, `Menu`                                                                                                                                              |
| [Tables](components/tables.md)                   | `DataTable`, the table primitives, a filter bar                                                                                                                                                           |
| [Data](components/data.md)                       | Audit diff, kanban board, event calendar, totals and amounts, plan cards, dates, clocks and countdowns, KPI cards                                                                                         |
| [Feedback](components/feedback.md)               | Toasts, alert banners, progress bars and rings, tooltips                                                                                                                                                  |
| [Monitoring](components/monitoring.md)           | Health checks, the node grid, uptime monitoring, log views and job logs                                                                                                                                   |
| [Navigation](components/navigation.md)           | Pagination, the breadcrumb, the record pager, step marks, tabs                                                                                                                                            |
| [Lists](components/lists.md)                     | Stacked list rows, checklists, results of an action, files and uploads, comments, notification rows and a notifications page                                                                              |
| [Chat](components/chat.md)                       | Chat building blocks, the chatbot, rich replies                                                                                                                                                           |
| [Forms](components/forms.md)                     | The slider, the color and phone fields, the error summary, date range presets, the combobox with typed text, the number input, the line items editor, the permission grid, password strength, card fields |
| [Layout](components/layout.md)                   | The application shell (search in the topbar, layout modes), section cards, the site footer, split panes, auth layouts and forms                                                                           |
| [Media](components/media.md)                     | `CodeBlock`, `QrCode`, `Lightbox`                                                                                                                                                                         |
| [Typography](components/typography.md)           | `Highlight`                                                                                                                                                                                               |
| [Variants worth knowing](components/variants.md) | Props that are easy to miss                                                                                                                                                                               |

## Props reference

[Every component](api/README.md) with its import line and its props: type, default and
description, then the types they name. One page per Storybook group, written from the sources by
`make api-docs`.

## Specifications

- [Themes and accents](specs/themes-accents.md): how the themes and accents are built.

## Contributing

[CONTRIBUTING.md](../CONTRIBUTING.md) covers setup, tests, the component API rules and releases.
