# Data: labels

<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->

The texts the components of the Data group write, to translate or to reword: give them to `LabelsProvider` (`ChartLabelsProvider` for a chart) or to the `labels` of a component. [The props](../data.md).

## AuditDiffLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `field` | `string` | `'Field'` | Header of the first column of the `table` variant. Default `Field`. |
| `before` | `string` | `'Before'` | Header of the old values, and the "before" a screen reader hears in `inline`. Default `Before`. |
| `after` | `string` | `'After'` | Header of the new values, and the "after" a screen reader hears in `inline`. Default `After`. |
| `empty` | `string` | `'empty'` | Read in place of the "—" shown for a value that is absent. Default `empty`. |
| `removed` | `string` | `'removed:'` | Read before a word the new text no longer has. Default `removed:`. |
| `added` | `string` | `'added:'` | Read before a word the new text adds. Default `added:`. |

## BarListLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `empty` | `string` | `'No data'` | Shown in place of the list when `items` is empty. Default `No data`. |

## CountdownLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `days` | `string` | `'Days'` | Caption of the days tile, and the unit a screen reader hears. Default `Days`. |
| `hours` | `string` | `'Hours'` | … of the hours. Default `Hours`. |
| `minutes` | `string` | `'Minutes'` | … of the minutes. Default `Minutes`. |
| `seconds` | `string` | `'Seconds'` | … of the seconds. Default `Seconds`. |
| `shortDays` | `string` | `'d'` | Suffix of the days in the one-line forms (`2d 4h`). Default `d`. |
| `shortHours` | `string` | `'h'` | … of the hours. Default `h`. |
| `shortMinutes` | `string` | `'m'` | … of the minutes. Default `m`. |
| `shortSeconds` | `string` | `'s'` | … of the seconds. Default `s`. |
| `ends` | `string` | `'Ends in'` | The text before the count when the host passes no `label`. Default `Ends in`. |
| `completed` | `string` | `'Ended'` | The text once the count has reached zero, when the host passes no `completedLabel`. Default `Ended`. |

## EventCalendarLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `viewSwitch` | `string` | `'Calendar view'` | Name of the switch between the three views. Default `Calendar view`. |
| `month` | `string` | `'Month'` | The month view's segment. Default `Month`. |
| `week` | `string` | `'Week'` | The week view's segment. Default `Week`. |
| `day` | `string` | `'Day'` | The day view's segment. Default `Day`. |
| `today` | `string` | `'Today'` | The button that goes back to the period that holds today. Default `Today`. |
| `alreadyShowing` | `(view: CalendarView) => string` | `Already showing the current month` | Tooltip of Today while the period shown holds today, given the view. Default `Already showing the current month`. |
| `backToCurrent` | `(view: CalendarView) => string` | `Back to the current month` | Tooltip of Today otherwise. Default `Back to the current month`. |
| `previous` | `(view: CalendarView) => string` | `Previous month` | Name of the button to the period before. Default `Previous month`. |
| `next` | `(view: CalendarView) => string` | `Next month` | Name of the button to the period after. Default `Next month`. |
| `empty` | `(view: CalendarView) => string` | `No events this month` | Shown under the grid when no event falls in the period shown. Default `No events this month`. |
| `more` | `string` | `'more'` | The word after "+3" on the button of a busy day; only a screen reader hears it on a phone. Default `more`. |
| `hiddenEvents` | `(hidden: number, day: string) => string` | `+3 more on Thursday, May 7, 2026` | Name of that button, given the hidden count and the day. Default `+3 more on Thursday, May 7, 2026`. |
| `eventsOn` | `(day: string) => string` | `Events on Thursday, May 7, 2026` | Name of the list of a day's events, given the day. Default `Events on Thursday, May 7, 2026`. |
| `noEventsOnDay` | `string` | `'No events'` | The line under the grid of a phone when the picked day has no event. Default `No events`. |
| `schedule` | `(period: string) => string` | `Schedule for May 2026` | Name of the hour grid, given the period's title. Default `Schedule for May 2026`. |
| `weekDays` | `string` | `'Days of the week'` | Name of the strip of days of a phone's week. Default `Days of the week`. |
| `allDayEvents` | `string` | `'All-day events'` | Name of the row of all-day events. Default `All-day events`. |
| `allDay` | `string` | `'all-day'` | The row's caption. Default `all-day`. |
| `continuedFrom` | `string` | `', continued from the previous day'` | Read after an event that began the day before. Default `, continued from the previous day`. |
| `continuesOn` | `string` | `', continues on the next day'` | Read after an event that goes on the day after. Default `, continues on the next day`. |
| `cursorOnDay` | `(day: string) => string` | `Thursday, May 7, 2026, all-day. Press Enter to choose this day.` | Read when the keyboard cursor is on the all-day row of a day. Default `Thursday, May 7, 2026, all-day. Press Enter to choose this day.` |
| `cursorOnSlot` | `(day: string, time: string) => string` | `Thursday, May 7, 2026, 9:30 AM. Press Enter to choose this time.` | Read when the cursor is on a time slot. Default `Thursday, May 7, 2026, 9:30 AM. Press Enter to choose this time.` |

## IntegrationCardLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `connected` | `string` | `'Connected'` | The badge of a connected integration. Default `Connected`. |
| `available` | `string` | `'Available'` | … of one that can be connected. Default `Available`. |
| `error` | `string` | `'Error'` | … of one in error. Default `Error`. |
| `pending` | `string` | `'Pending'` | … of one waiting. Default `Pending`. |

## KanbanBoardLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `board` | `string` | `'Kanban board'` | Name of the board when the host passes no `ariaLabel`. Default `Kanban board`. |
| `dragInstructions` | `string` | `'Press Space or Enter to pick up the card. Use the arrow keys to move it, Space or Enter to drop it, Escape to cancel.'` | What a screen reader hears on a card's grip. Default `Press Space or Enter to pick up the card. Use the arrow keys to move it, Space or Enter to drop it, Escape to cancel.` |
| `pickedUp` | `(title: string, column: string, position: number, size: number) => string` | `Picked up Fix login. Column Doing, position 2 of 5.` | Announced when a card is picked up, given its title, its column and its place. Default `Picked up Fix login. Column Doing, position 2 of 5.` |
| `moved` | `(column: string, position: number, size: number) => string` | `Column Doing, position 2 of 5.` | Announced as the card moves, given the column and the place. Default `Column Doing, position 2 of 5.` |
| `dropped` | `(title: string, column: string, position: number, size: number) => string` | `Fix login dropped in Doing, position 2 of 5.` | Announced when it is dropped, or moved from its menu. Default `Fix login dropped in Doing, position 2 of 5.` |
| `cancelled` | `(title: string, column: string, position: number, size: number) => string` | `Move cancelled. Fix login is back in Doing, position 2 of 5.` | Announced when the move is cancelled. Default `Move cancelled. Fix login is back in Doing, position 2 of 5.` |
| `moveCard` | `(title: string) => string` | `Move card: Fix login` | Name of a card's grip, given its title. Default `Move card: Fix login`. |
| `cardActions` | `(title: string) => string` | `Card actions: Fix login` | Name of a card's menu button. Default `Card actions: Fix login`. |
| `actionsFor` | `(title: string) => string` | `Actions for Fix login` | Name of a card's menu. Default `Actions for Fix login`. |
| `moveTo` | `string` | `'Move to'` | The group of columns a card can move to. Default `Move to`. |
| `moveUp` | `string` | `'Move up'` | The menu item that moves a card up. Default `Move up`. |
| `moveDown` | `string` | `'Move down'` | The menu item that moves a card down. Default `Move down`. |
| `cards` | `(count: number) => string` | `cards` | The unit a screen reader hears after a column's count, given the count. Default `cards`. |
| `empty` | `string` | `'No cards'` | Shown in a column with no card, when the column gives no `empty`. Default `No cards`. |
| `addCard` | `string` | `'Add card'` | The button that adds a card to a column. Default `Add card`. |
| `addCardTo` | `(column: string) => string` | `to Backlog` | Read after it, given the column's title. Default `to Backlog`. |

## KpiCardLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `exactValue` | `string` | `'Exact value'` | The caption under the exact value in the tooltip of a shortened figure. Default `Exact value`. |
| `exactValueHint` | `string` | `', exact value'` | Read before the exact value, after the figure, for a screen reader. Default `, exact value`. |

## MiniCalendarLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `previousMonth` | `string` | `'Previous month'` | Name of the button to the month before. Default `Previous month`. |
| `nextMonth` | `string` | `'Next month'` | Name of the button to the month after. Default `Next month`. |

## PipelineStagesLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `conversion` | `(rate: string, from: string) => string` | `54.8% from Qualified` | What a screen reader hears after a stage's figures, given the rate and the stage it comes from. Default `54.8% from Qualified`. |
| `previousStage` | `string` | `'the previous stage'` | The stage it comes from when its label is not text. Default `the previous stage`. |

## PlanCardLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `current` | `string` | `'Current plan'` | The disabled button of the plan in use. Default `Current plan`. |
| `included` | `string` | `'Included:'` | Read before a feature the plan has. Default `Included:`. |
| `notIncluded` | `string` | `'Not included:'` | Read before a feature the plan lacks. Default `Not included:`. |

## TrendDeltaLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `increase` | `string` | `'increase'` | Read before a rise, hidden. Default `increase`. |
| `decrease` | `string` | `'decrease'` | … a drop. Default `decrease`. |
| `noChange` | `string` | `'no change'` | … a change of zero. Default `no change`. |
