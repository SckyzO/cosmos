# Foundations: props

<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->

The props of the components of the Foundations group. [All the groups](README.md).

A default is read in the code. One with a `*` is given by the comment of the prop alone.

## LabelsProvider

Translates the text the components write themselves: the names of their
buttons ("Show 2 more pages"), their default titles ("No data"), the words of their states
("Try again"). Mount it once, at the root, next to `LinkProvider`, with the app's dictionary
for the language on show; `englishLabels` is the full English one to start from.

```tsx
const fr: LabelsInput = {
  breadcrumb: { landmark: "Fil d'Ariane", showHidden: (count) => `Afficher ${count} pages` },
  errorState: { retry: 'Réessayer' },
};
<LabelsProvider labels={fr}>{app}</LabelsProvider>
```

`locale` is the language's BCP 47 tag, for the dates, times, numbers and sizes the components
write: `<LabelsProvider labels={fr} locale="fr-FR">`. A component's own `labels` prop wins over
the provider, and a nested provider over the outer one, key by key. Text the app passes in (`title`, `items`…) is the app's and never goes through
here.

```tsx
import { LabelsProvider } from '@sckyzo/cosmos-react';
```

[Foundations/LabelsProvider in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/foundations-labelsprovider--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `labels` | `LabelsInput` | – | The texts the components write, translated: any key of any component (see `CosmosLabels`). What is left out stays as the outer provider has it, else English. Optional: a provider that gives only a `locale` leaves the text in English. |
| `locale` | `string` | – | BCP 47 tag (`'fr-FR'`) of the language on show: the default of every component that writes a date, a time, a number or a size, and of the ones that format in English with no `locale` of their own. A component's own `locale` wins. What is left out stays as the outer provider has it, else the runtime's default. |
| `children` | `ReactNode` | **required** | |

Types: [`LabelsInput`](#labelsinput-type), [`AppearanceLabels`](#appearancelabels-type), [`CommentThreadLabels`](#commentthreadlabels-type), [`HealthStatusLabels`](#healthstatuslabels-type), [`CosmosThemeChoice`](#cosmosthemechoice-type).

### LabelsInput (type)

What an app gives `LabelsProvider`: for any component, the labels it translates. A component or
a key left out keeps its English default.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `activeFiltersBar` | `ActiveFiltersBarLabels` | – | |
| `alertBanner` | `AlertBannerLabels` | – | |
| `announcementBar` | `AnnouncementBarLabels` | – | |
| `appearance` | `AppearanceLabels` | – | |
| `appearanceMenu` | `AppearanceMenuLabels` | – | |
| `appearanceSettings` | `AppearanceSettingsLabels` | – | |
| `auditDiff` | `AuditDiffLabels` | – | |
| `avatarGroup` | `AvatarGroupLabels` | – | |
| `avatarUploader` | `AvatarUploaderLabels` | – | |
| `backToTopFab` | `BackToTopFabLabels` | – | |
| `barList` | `BarListLabels` | – | |
| `breadcrumb` | `BreadcrumbLabels` | – | |
| `calendar` | `CalendarLabels` | – | |
| `cardExpiryInput` | `CardExpiryInputLabels` | – | |
| `cardFields` | `CardFieldsLabels` | – | |
| `carousel` | `CarouselLabels` | – | |
| `chatComposer` | `ChatComposerLabels` | – | |
| `chatConversationList` | `ChatConversationListLabels` | – | |
| `chatMessage` | `ChatMessageLabels` | – | |
| `chatMessageActions` | `ChatMessageActionsLabels` | – | |
| `chatSources` | `ChatSourcesLabels` | – | |
| `chatSuggestions` | `ChatSuggestionsLabels` | – | |
| `chatThread` | `ChatThreadLabels` | – | |
| `chatToolCall` | `ChatToolCallLabels` | – | |
| `chatTypingIndicator` | `ChatTypingIndicatorLabels` | – | |
| `chatbot` | `ChatbotLabels` | – | |
| `checklist` | `ChecklistLabels` | – | |
| `clipboard` | `ClipboardLabels` | – | |
| `codeBlock` | `CodeBlockLabels` | – | |
| `colorInput` | `ColorInputLabels` | – | |
| `columnFilterDropdown` | `ColumnFilterDropdownLabels` | – | |
| `columnHeader` | `ColumnHeaderLabels` | – | |
| `combobox` | `ComboboxLabels` | – | |
| `commandPalette` | `CommandPaletteLabels` | – | |
| `commandPaletteTrigger` | `CommandPaletteTriggerLabels` | – | |
| `comment` | `CommentLabels` | – | |
| `commentComposer` | `CommentComposerLabels` | – | |
| `commentThread` | `CommentThreadLabels` | – | |
| `confirmationModal` | `ConfirmationModalLabels` | – | |
| `cookieBanner` | `CookieBannerLabels` | – | |
| `countdown` | `CountdownLabels` | – | |
| `customizer` | `CustomizerLabels` | – | |
| `dataTable` | `DataTableLabels` | – | |
| `datePicker` | `DatePickerLabels` | – | |
| `drawer` | `DrawerLabels` | – | |
| `dropdown` | `DropdownLabels` | – | |
| `dropzone` | `DropzoneLabels` | – | |
| `emptyState` | `EmptyStateLabels` | – | |
| `errorState` | `ErrorStateLabels` | – | |
| `errorSummary` | `ErrorSummaryLabels` | – | |
| `eventCalendar` | `EventCalendarLabels` | – | |
| `fileInput` | `FileInputLabels` | – | |
| `fileTile` | `FileTileLabels` | – | |
| `formFooter` | `FormFooterLabels` | – | |
| `healthCheckList` | `HealthCheckListLabels` | – | |
| `healthMatrix` | `HealthMatrixLabels` | – | |
| `healthStatus` | `HealthStatusLabels` | – | |
| `healthSummary` | `HealthSummaryLabels` | – | |
| `helpOverlay` | `HelpOverlayLabels` | – | |
| `iconPicker` | `IconPickerLabels` | – | |
| `integrationCard` | `IntegrationCardLabels` | – | |
| `jobLog` | `JobLogLabels` | – | |
| `kanbanBoard` | `KanbanBoardLabels` | – | |
| `kpiCard` | `KpiCardLabels` | – | |
| `languageMenu` | `LanguageMenuLabels` | – | |
| `lightbox` | `LightboxLabels` | – | |
| `lineItemsEditor` | `LineItemsLabels` | – | |
| `loadingState` | `LoadingStateLabels` | – | |
| `logViewer` | `LogViewerLabels` | – | |
| `mapMarkerList` | `MapMarkerListLabels` | – | |
| `mapView` | `MapViewLabels` | – | |
| `markStylePicker` | `MarkStylePickerLabels` | – | |
| `miniCalendar` | `MiniCalendarLabels` | – | |
| `modal` | `ModalLabels` | – | |
| `multiSelect` | `MultiSelectLabels` | – | |
| `navbar` | `NavbarLabels` | – | |
| `newPasswordForm` | `NewPasswordFormLabels` | – | |
| `nodeGrid` | `NodeGridLabels` | – | |
| `nodeStateBar` | `NodeStateBarLabels` | – | |
| `notificationCard` | `NotificationCardLabels` | – | |
| `notificationRow` | `NotificationRowLabels` | – | |
| `notificationsPanel` | `NotificationsPanelLabels` | – | |
| `numberInput` | `NumberInputLabels` | – | |
| `otpInput` | `OtpInputLabels` | – | |
| `outcomeList` | `OutcomeListLabels` | – | |
| `pagination` | `PaginationLabels` | – | |
| `passwordInput` | `PasswordInputLabels` | – | |
| `passwordPolicyChecker` | `PasswordPolicyLabels` | – | |
| `passwordStrengthMeter` | `PasswordStrengthLabels` | – | |
| `permissionGrid` | `PermissionGridLabels` | – | |
| `phoneInput` | `PhoneInputLabels` | – | |
| `pipelineStages` | `PipelineStagesLabels` | – | |
| `planCard` | `PlanCardLabels` | – | |
| `progressBar` | `ProgressBarLabels` | – | |
| `rating` | `RatingLabels` | – | |
| `recordPager` | `RecordPagerLabels` | – | |
| `refreshButton` | `RefreshButtonLabels` | – | |
| `repeater` | `RepeaterLabels` | – | |
| `resetPasswordForm` | `ResetPasswordFormLabels` | – | |
| `richTextEditor` | `RichTextEditorLabels` | – | |
| `rowActionButton` | `RowActionButtonLabels` | – | |
| `rowActionsMenu` | `RowActionsMenuLabels` | – | |
| `searchInput` | `SearchInputLabels` | – | |
| `secretValue` | `SecretValueLabels` | – | |
| `sectionCard` | `SectionCardLabels` | – | |
| `shell` | `ShellLabels` | – | |
| `sidebar` | `SidebarLabels` | – | |
| `sidebarToggle` | `SidebarToggleLabels` | – | |
| `signInForm` | `SignInFormLabels` | – | |
| `signUpForm` | `SignUpFormLabels` | – | |
| `siteFooter` | `SiteFooterLabels` | – | |
| `slider` | `SliderLabels` | – | |
| `socialAuthButtons` | `SocialAuthButtonsLabels` | – | |
| `spinner` | `SpinnerLabels` | – | |
| `stackedList` | `StackedListLabels` | – | |
| `staleBadge` | `StaleBadgeLabels` | – | |
| `statefulSaveButton` | `StatefulSaveButtonLabels` | – | |
| `statusBadge` | `StatusBadgeLabels` | – | |
| `stepper` | `StepperLabels` | – | |
| `stickyScrollNav` | `StickyScrollNavLabels` | – | |
| `tabs` | `TabsLabels` | – | |
| `tag` | `TagLabels` | – | |
| `tagInput` | `TagInputLabels` | – | |
| `themeToggle` | `ThemeToggleLabels` | – | |
| `timeRangeSelect` | `TimeRangeSelectLabels` | – | |
| `toaster` | `ToasterLabels` | – | |
| `tooltipHelp` | `TooltipHelpLabels` | – | |
| `topbar` | `TopbarLabels` | – | |
| `trendDelta` | `TrendDeltaLabels` | – | |
| `twoStepVerificationForm` | `TwoStepVerificationLabels` | – | |
| `unsavedIndicator` | `UnsavedIndicatorLabels` | – | |
| `uploadQueue` | `UploadQueueLabels` | – | |
| `uptime` | `UptimeLabels` | – | |
| `userMenu` | `UserMenuLabels` | – | |
| `verticalNavigation` | `VerticalNavigationLabels` | – | |
| `videoEmbed` | `VideoEmbedLabels` | – | |
| `zoomBar` | `ZoomBarLabels` | – | |

### AppearanceLabels (type)

The names of the options the appearance components offer by default (`COSMOS_THEMES`,
`COSMOS_ACCENTS`…), read by `AppearanceSettings`, `AppearanceMenu` and `Customizer`. A list the
app passes (`themes`, `accents`…) keeps its own labels, except for a choice it left as it is.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `themeLight` | `string` | `'Light'` | Default `Light`. |
| `themeSand` | `string` | `'Sand'` | Default `Sand`. |
| `themeDark` | `string` | `'Dark'` | Default `Dark`. |
| `themeDeepBlue` | `string` | `'Deep Blue'` | Default `Deep Blue`. |
| `themeSystem` | `string` | `'System'` | The opt-in `COSMOS_SYSTEM_THEME`. Default `System`. |
| `accentBlue` | `string` | `'Blue'` | Default `Blue`. |
| `accentIndigo` | `string` | `'Indigo'` | Default `Indigo`. |
| `accentViolet` | `string` | `'Violet'` | Default `Violet`. |
| `accentPurple` | `string` | `'Purple'` | Default `Purple`. |
| `accentRose` | `string` | `'Rose'` | Default `Rose`. |
| `accentTeal` | `string` | `'Teal'` | Default `Teal`. |
| `accentCyan` | `string` | `'Cyan'` | Default `Cyan`. |
| `accentGraphite` | `string` | `'Graphite'` | Default `Graphite`. |
| `accentRed` | `string` | `'Red'` | Default `Red`. |
| `accentOrange` | `string` | `'Orange'` | Default `Orange`. |
| `accentAmber` | `string` | `'Amber'` | Default `Amber`. |
| `accentGreen` | `string` | `'Green'` | Default `Green`. |
| `fontSystem` | `string` | `'System'` | The device's own font (the other fonts are named by their families). Default `System`. |
| `textSizeSmall` | `string` | `'Small'` | Default `Small`. |
| `textSizeDefault` | `string` | `'Default'` | Default `Default`. |
| `textSizeLarge` | `string` | `'Large'` | Default `Large`. |
| `textSizeExtraLarge` | `string` | `'Extra large'` | Default `Extra large`. |
| `densityCompact` | `string` | `'Compact'` | Default `Compact`. |
| `densityDefault` | `string` | `'Default'` | Default `Default`. |
| `densityComfortable` | `string` | `'Comfortable'` | Default `Comfortable`. |
| `radiusNone` | `string` | `'None'` | Default `None`. |
| `radiusSmall` | `string` | `'Small'` | Default `Small`. |
| `radiusDefault` | `string` | `'Default'` | Default `Default`. |
| `radiusLarge` | `string` | `'Large'` | Default `Large`. |
| `motionNormal` | `string` | `'Normal'` | Default `Normal`. |
| `motionReduced` | `string` | `'Reduced'` | Default `Reduced`. |
| `sample` | `string` | `'Aa'` | The sample of each font and text size in `AppearanceSettings`. Default `Aa`. |

### CommentThreadLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `'Comments'` | Accessible name of the list when the host passes no `label`. Default `Comments`. |
| `emptyTitle` | `string` | `'No comments yet'` | Title of the empty state when the host passes no `emptyTitle`. Default `No comments yet`. |

### HealthStatusLabels (type)

The status in full, keyed by status code, for the name of a cell or a node, a legend, a count:
`OK`, `Warning`, `Critical`, `Unknown`, `Info`. One reading for every health component.

```ts
type HealthStatusLabels = Record<HealthStatus, string>;
```

### CosmosThemeChoice (type)

What a user can choose as a theme: a Cosmos theme, or `system` to follow
`prefers-color-scheme`. `system` is not a theme of its own (it has no CSS):
`applyAppearance` resolves it to the light or the dark theme.

```ts
type CosmosThemeChoice = 'light' | 'sand' | 'dark' | 'deep-blue' | 'system';
```
