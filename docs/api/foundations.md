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

The app in French: the texts the components write, and the way they write dates and numbers. `frenchLabels` has them all; give only some keys to change a few words.

```tsx
import { DateTime, LabelsProvider, Pagination } from '@sckyzo/cosmos-react';
import { frenchLabels } from '@sckyzo/cosmos-react/locales/fr';

export const App = () => (
  <LabelsProvider labels={frenchLabels} locale="fr-FR">
    <DateTime value="2027-01-01T10:32:00Z" timeZone="Europe/Paris" />
    <Pagination totalPages={12} />
  </LabelsProvider>
);
```

An app in Arabic, from right to left. `dir` on `<html>` mirrors every component, and the dictionary translates the texts they write; the keys left out stay in English.

```tsx
import { useEffect } from 'react';
import { ErrorState, LabelsProvider, type LabelsInput } from '@sckyzo/cosmos-react';

const ar: LabelsInput = { errorState: { retry: 'أعد المحاولة' } };

export function ArabicApp({ reload }: { reload?: () => void }) {
  useEffect(() => {
    document.documentElement.lang = 'ar';
    document.documentElement.dir = 'rtl';
  }, []);
  return (
    <LabelsProvider labels={ar} locale="ar">
      <ErrorState title="تعذر تحميل البيانات" onRetry={() => reload?.()} />
    </LabelsProvider>
  );
}
```

[Foundations/LabelsProvider in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/foundations-labelsprovider--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `labels` | `LabelsInput` | – | The texts the components write, translated: any key of any component (see `CosmosLabels`). What is left out stays as the outer provider has it, else English. Optional: a provider that gives only a `locale` leaves the text in English. |
| `locale` | `string` | – | BCP 47 tag (`'fr-FR'`) of the language on show: the default of every component that writes a date, a time, a number or a size, and of the ones that format in English with no `locale` of their own. A component's own `locale` wins. What is left out stays as the outer provider has it, else the runtime's default. |
| `children` | `ReactNode` | **required** | The app, or the part of it that takes these labels and this locale. |

Types: [`LabelsInput`](#labelsinput-type), [`AppearanceLabels`](labels/foundations.md#appearancelabels-type), [`CommentThreadLabels`](labels/foundations.md#commentthreadlabels-type), [`HealthStatusLabels`](labels/foundations.md#healthstatuslabels-type), [`CosmosThemeChoice`](#cosmosthemechoice-type).

### LabelsInput (type)

What an app gives `LabelsProvider`: for any component, the labels it translates. A component or
a key left out keeps its English default.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `activeFiltersBar` | `ActiveFiltersBarLabels` | – | The texts of [`ActiveFiltersBar`](tables.md#activefiltersbar). |
| `alertBanner` | `AlertBannerLabels` | – | The texts of [`AlertBanner`](feedback.md#alertbanner). |
| `announcementBar` | `AnnouncementBarLabels` | – | The texts of [`AnnouncementBar`](feedback.md#announcementbar). |
| `appearance` | `AppearanceLabels` | – | The names of the choices `AppearanceSettings`, `AppearanceMenu` and `Customizer` offer: themes, accents, text sizes, densities, corners and motion. |
| `appearanceMenu` | `AppearanceMenuLabels` | – | The texts of [`AppearanceMenu`](settings.md#appearancemenu). |
| `appearanceSettings` | `AppearanceSettingsLabels` | – | The texts of [`AppearanceSettings`](settings.md#appearancesettings). |
| `auditDiff` | `AuditDiffLabels` | – | The texts of [`AuditDiff`](data.md#auditdiff). |
| `avatarGroup` | `AvatarGroupLabels` | – | The texts of [`AvatarGroup`](atoms.md#avatargroup). |
| `avatarUploader` | `AvatarUploaderLabels` | – | The texts of [`AvatarUploader`](forms.md#avataruploader). |
| `backToTopFab` | `BackToTopFabLabels` | – | The texts of [`BackToTopFab`](atoms.md#backtotopfab). |
| `barList` | `BarListLabels` | – | The texts of [`BarList`](data.md#barlist). |
| `breadcrumb` | `BreadcrumbLabels` | – | The texts of [`Breadcrumb`](navigation.md#breadcrumb). |
| `calendar` | `CalendarLabels` | – | The texts of [`Calendar`](forms.md#calendar). |
| `cardExpiryInput` | `CardExpiryInputLabels` | – | The texts of [`CardExpiryInput`](forms.md#cardexpiryinput). |
| `cardFields` | `CardFieldsLabels` | – | The texts of [`CardFields`](forms.md#cardfields). |
| `carousel` | `CarouselLabels` | – | The texts of [`Carousel`](media.md#carousel). |
| `chatComposer` | `ChatComposerLabels` | – | The texts of [`ChatComposer`](chat.md#chatcomposer). |
| `chatConversationList` | `ChatConversationListLabels` | – | The texts of [`ChatConversationList`](chat.md#chatconversationlist). |
| `chatMessage` | `ChatMessageLabels` | – | The texts of [`ChatMessage`](chat.md#chatmessage). |
| `chatMessageActions` | `ChatMessageActionsLabels` | – | The texts of [`ChatMessageActions`](chat.md#chatmessageactions). |
| `chatSources` | `ChatSourcesLabels` | – | The texts of [`ChatSources`](chat.md#chatsources). |
| `chatSuggestions` | `ChatSuggestionsLabels` | – | The texts of [`ChatSuggestions`](chat.md#chatsuggestions). |
| `chatThread` | `ChatThreadLabels` | – | The texts of [`ChatThread`](chat.md#chatthread). |
| `chatToolCall` | `ChatToolCallLabels` | – | The texts of [`ChatToolCall`](chat.md#chattoolcall). |
| `chatTypingIndicator` | `ChatTypingIndicatorLabels` | – | The texts of [`ChatTypingIndicator`](chat.md#chattypingindicator). |
| `chatbot` | `ChatbotLabels` | – | The texts of [`Chatbot`](chat.md#chatbot). |
| `checklist` | `ChecklistLabels` | – | The texts of [`Checklist`](lists.md#checklist). |
| `clipboard` | `ClipboardLabels` | – | The texts of [`Clipboard`](atoms.md#clipboard). |
| `codeBlock` | `CodeBlockLabels` | – | The texts of [`CodeBlock`](media.md#codeblock) and [`CodeBlock (@sckyzo/cosmos-react/code)`](media.md#codeblock-sckyzocosmos-reactcode). |
| `colorInput` | `ColorInputLabels` | – | The texts of [`ColorInput`](forms.md#colorinput). |
| `columnFilterDropdown` | `ColumnFilterDropdownLabels` | – | The texts of [`ColumnFilterDropdown`](tables.md#columnfilterdropdown). |
| `columnHeader` | `ColumnHeaderLabels` | – | The texts of [`ColumnHeader`](tables.md#columnheader). |
| `combobox` | `ComboboxLabels` | – | The texts of [`Combobox`](forms.md#combobox). |
| `commandPalette` | `CommandPaletteLabels` | – | The texts of [`CommandPalette`](overlays.md#commandpalette). |
| `commandPaletteTrigger` | `CommandPaletteTriggerLabels` | – | The texts of [`CommandPaletteTrigger`](overlays.md#commandpalettetrigger). |
| `comment` | `CommentLabels` | – | The texts of [`Comment`](lists.md#comment) and [`CommentThread`](lists.md#commentthread). |
| `commentComposer` | `CommentComposerLabels` | – | The texts of [`CommentComposer`](lists.md#commentcomposer). |
| `commentThread` | `CommentThreadLabels` | – | The texts of [`CommentThread`](lists.md#commentthread). |
| `confirmationModal` | `ConfirmationModalLabels` | – | The texts of [`ConfirmationModal`](overlays.md#confirmationmodal). |
| `cookieBanner` | `CookieBannerLabels` | – | The texts of [`CookieBanner`](feedback.md#cookiebanner). |
| `countdown` | `CountdownLabels` | – | The texts of [`Countdown`](data.md#countdown). |
| `customizer` | `CustomizerLabels` | – | The texts of [`Customizer`](settings.md#customizer). |
| `dataTable` | `DataTableLabels` | – | The texts of [`DataTable`](tables.md#datatable). |
| `datePicker` | `DatePickerLabels` | – | The texts of [`DatePicker`](forms.md#datepicker). |
| `drawer` | `DrawerLabels` | – | The texts of [`Drawer`](overlays.md#drawer). |
| `dropdown` | `DropdownLabels` | – | The texts of [`Dropdown`](overlays.md#dropdown). |
| `dropzone` | `DropzoneLabels` | – | The texts of [`Dropzone`](forms.md#dropzone). |
| `emptyState` | `EmptyStateLabels` | – | The texts of [`EmptyState`](feedback.md#emptystate). |
| `errorState` | `ErrorStateLabels` | – | The texts of [`ErrorState`](feedback.md#errorstate). |
| `errorSummary` | `ErrorSummaryLabels` | – | The texts of [`ErrorSummary`](forms.md#errorsummary). |
| `eventCalendar` | `EventCalendarLabels` | – | The texts of [`EventCalendar`](data.md#eventcalendar). |
| `fileInput` | `FileInputLabels` | – | The texts of [`FileInput`](forms.md#fileinput). |
| `fileTile` | `FileTileLabels` | – | The texts of [`FileTile`](lists.md#filetile). |
| `formFooter` | `FormFooterLabels` | – | The texts of [`FormFooter`](forms.md#formfooter). |
| `healthCheckList` | `HealthCheckListLabels` | – | The texts of [`HealthCheckList`](monitoring.md#healthchecklist). |
| `healthMatrix` | `HealthMatrixLabels` | – | The texts of [`HealthMatrix`](monitoring.md#healthmatrix). |
| `healthStatus` | `HealthStatusLabels` | – | The texts of [`HealthCheckList`](monitoring.md#healthchecklist), [`HealthMatrix`](monitoring.md#healthmatrix), [`HealthSummary`](monitoring.md#healthsummary) and [`NodeGrid`](monitoring.md#nodegrid). |
| `healthSummary` | `HealthSummaryLabels` | – | The texts of [`HealthSummary`](monitoring.md#healthsummary). |
| `helpOverlay` | `HelpOverlayLabels` | – | The texts of [`HelpOverlay`](overlays.md#helpoverlay). |
| `iconPicker` | `IconPickerLabels` | – | The texts of [`IconPicker`](forms.md#iconpicker). |
| `integrationCard` | `IntegrationCardLabels` | – | The texts of [`IntegrationCard`](data.md#integrationcard). |
| `jobLog` | `JobLogLabels` | – | The texts of [`JobLog`](monitoring.md#joblog). |
| `kanbanBoard` | `KanbanBoardLabels` | – | The texts of [`KanbanBoard`](data.md#kanbanboard). |
| `kpiCard` | `KpiCardLabels` | – | The texts of [`KpiCard`](data.md#kpicard). |
| `languageMenu` | `LanguageMenuLabels` | – | The texts of [`LanguageMenu`](settings.md#languagemenu). |
| `lightbox` | `LightboxLabels` | – | The texts of [`Lightbox`](media.md#lightbox). |
| `lineItemsEditor` | `LineItemsLabels` | – | The texts of [`LineItemsEditor`](forms.md#lineitemseditor). |
| `loadingState` | `LoadingStateLabels` | – | The texts of [`LoadingState`](feedback.md#loadingstate). |
| `logViewer` | `LogViewerLabels` | – | The texts of [`LogEntryDetail`](monitoring.md#logentrydetail), [`LogLevelBadge`](monitoring.md#loglevelbadge), [`LogToolbar`](monitoring.md#logtoolbar) and [`LogViewer`](monitoring.md#logviewer). |
| `mapMarkerList` | `MapMarkerListLabels` | – | The texts of [`MapMarkerList`](media.md#mapmarkerlist). |
| `mapView` | `MapViewLabels` | – | The texts of [`MapView`](media.md#mapview). |
| `markStylePicker` | `MarkStylePickerLabels` | – | The texts of [`MarkStylePicker`](forms.md#markstylepicker). |
| `miniCalendar` | `MiniCalendarLabels` | – | The texts of [`MiniCalendar`](data.md#minicalendar). |
| `modal` | `ModalLabels` | – | The texts of [`Modal`](overlays.md#modal). |
| `multiSelect` | `MultiSelectLabels` | – | The texts of [`MultiSelect`](forms.md#multiselect). |
| `navbar` | `NavbarLabels` | – | The texts of [`Navbar`](navigation.md#navbar). |
| `newPasswordForm` | `NewPasswordFormLabels` | – | The texts of [`NewPasswordForm`](examples.md#newpasswordform). |
| `nodeGrid` | `NodeGridLabels` | – | The texts of [`NodeGrid`](monitoring.md#nodegrid). |
| `nodeStateBar` | `NodeStateBarLabels` | – | The texts of [`NodeStateBar`](monitoring.md#nodestatebar). |
| `notificationCard` | `NotificationCardLabels` | – | The texts of [`NotificationCard`](feedback.md#notificationcard). |
| `notificationRow` | `NotificationRowLabels` | – | The texts of [`NotificationRow`](lists.md#notificationrow) and [`NotificationsPanel`](overlays.md#notificationspanel). |
| `notificationsPanel` | `NotificationsPanelLabels` | – | The texts of [`NotificationsPanel`](overlays.md#notificationspanel). |
| `numberInput` | `NumberInputLabels` | – | The texts of [`NumberInput`](forms.md#numberinput). |
| `otpInput` | `OtpInputLabels` | – | The texts of [`OtpInput`](forms.md#otpinput). |
| `outcomeList` | `OutcomeListLabels` | – | The texts of [`OutcomeList`](lists.md#outcomelist). |
| `pagination` | `PaginationLabels` | – | The texts of [`Pagination`](navigation.md#pagination). |
| `passwordInput` | `PasswordInputLabels` | – | The texts of [`PasswordInput`](forms.md#passwordinput). |
| `passwordPolicyChecker` | `PasswordPolicyLabels` | – | The texts of [`NewPasswordForm`](examples.md#newpasswordform), [`SignUpForm`](examples.md#signupform) and [`PasswordPolicyChecker`](forms.md#passwordpolicychecker). |
| `passwordStrengthMeter` | `PasswordStrengthLabels` | – | The texts of [`PasswordStrengthMeter`](forms.md#passwordstrengthmeter). |
| `permissionGrid` | `PermissionGridLabels` | – | The texts of [`PermissionGrid`](forms.md#permissiongrid). |
| `phoneInput` | `PhoneInputLabels` | – | The texts of [`PhoneInput`](forms.md#phoneinput). |
| `pipelineStages` | `PipelineStagesLabels` | – | The texts of [`PipelineStages`](data.md#pipelinestages). |
| `planCard` | `PlanCardLabels` | – | The texts of [`PlanCard`](data.md#plancard). |
| `progressBar` | `ProgressBarLabels` | – | The texts of [`ProgressBar`](feedback.md#progressbar). |
| `rating` | `RatingLabels` | – | The texts of [`Rating`](feedback.md#rating). |
| `recordPager` | `RecordPagerLabels` | – | The texts of [`RecordPager`](navigation.md#recordpager). |
| `refreshButton` | `RefreshButtonLabels` | – | The texts of [`RefreshButton`](actions.md#refreshbutton). |
| `repeater` | `RepeaterLabels` | – | The texts of [`Repeater`](forms.md#repeater). |
| `resetPasswordForm` | `ResetPasswordFormLabels` | – | The texts of [`ResetPasswordForm`](examples.md#resetpasswordform). |
| `richTextEditor` | `RichTextEditorLabels` | – | The texts of `RichTextEditor`. Their English is `RICH_TEXT_EDITOR_LABELS`, from `@sckyzo/cosmos-react/editor`: `englishLabels` does not hold it. |
| `rowActionButton` | `RowActionButtonLabels` | – | The texts of [`RowActionButton`](actions.md#rowactionbutton). |
| `rowActionsMenu` | `RowActionsMenuLabels` | – | The texts of [`RowActionsMenu`](tables.md#rowactionsmenu). |
| `searchInput` | `SearchInputLabels` | – | The texts of [`SearchInput`](forms.md#searchinput). |
| `secretValue` | `SecretValueLabels` | – | The texts of [`SecretValue`](atoms.md#secretvalue). |
| `sectionCard` | `SectionCardLabels` | – | The texts of [`SectionCard`](layout.md#sectioncard). |
| `shell` | `ShellLabels` | – | The texts of [`Shell`](layout.md#shell). |
| `sidebar` | `SidebarLabels` | – | The texts of [`Sidebar`](layout.md#sidebar). |
| `sidebarToggle` | `SidebarToggleLabels` | – | The texts of [`SidebarToggle`](layout.md#sidebartoggle). |
| `signInForm` | `SignInFormLabels` | – | The texts of [`SignInForm`](examples.md#signinform). |
| `signUpForm` | `SignUpFormLabels` | – | The texts of [`SignUpForm`](examples.md#signupform). |
| `siteFooter` | `SiteFooterLabels` | – | The texts of [`SiteFooter`](layout.md#sitefooter). |
| `slider` | `SliderLabels` | – | The texts of [`Slider`](forms.md#slider). |
| `socialAuthButtons` | `SocialAuthButtonsLabels` | – | The texts of [`SocialAuthButtons`](examples.md#socialauthbuttons). |
| `spinner` | `SpinnerLabels` | – | The texts of [`Spinner`](atoms.md#spinner). |
| `stackedList` | `StackedListLabels` | – | The texts of [`StackedList`](lists.md#stackedlist). |
| `staleBadge` | `StaleBadgeLabels` | – | The texts of [`StaleBadge`](status.md#stalebadge). |
| `statefulSaveButton` | `StatefulSaveButtonLabels` | – | The texts of [`StatefulSaveButton`](actions.md#statefulsavebutton). |
| `statusBadge` | `StatusBadgeLabels` | – | The texts of [`NodeGrid`](monitoring.md#nodegrid), [`HealthDot`](status.md#healthdot) and [`StatusBadge`](status.md#statusbadge). |
| `stepper` | `StepperLabels` | – | The texts of [`Stepper`](navigation.md#stepper). |
| `stickyScrollNav` | `StickyScrollNavLabels` | – | The texts of [`StickyScrollNav`](navigation.md#stickyscrollnav). |
| `tabs` | `TabsLabels` | – | The texts of [`Tabs`](navigation.md#tabs). |
| `tag` | `TagLabels` | – | The texts of [`Tag`](atoms.md#tag). |
| `tagInput` | `TagInputLabels` | – | The texts of [`TagInput`](forms.md#taginput). |
| `themeToggle` | `ThemeToggleLabels` | – | The texts of [`ThemeToggle`](settings.md#themetoggle). |
| `timeRangeSelect` | `TimeRangeSelectLabels` | – | The texts of [`TimeRangeSelect`](forms.md#timerangeselect). |
| `toaster` | `ToasterLabels` | – | The texts of [`Toaster`](feedback.md#toaster). |
| `tooltipHelp` | `TooltipHelpLabels` | – | The texts of [`TooltipHelp`](feedback.md#tooltiphelp). |
| `topbar` | `TopbarLabels` | – | The texts of [`Topbar`](layout.md#topbar). |
| `trendDelta` | `TrendDeltaLabels` | – | The texts of [`TrendDelta`](data.md#trenddelta). |
| `twoStepVerificationForm` | `TwoStepVerificationLabels` | – | The texts of [`TwoStepVerificationForm`](examples.md#twostepverificationform). |
| `unsavedIndicator` | `UnsavedIndicatorLabels` | – | The texts of [`UnsavedIndicator`](actions.md#unsavedindicator). |
| `uploadQueue` | `UploadQueueLabels` | – | The texts of [`UploadQueue`](forms.md#uploadqueue). |
| `uptime` | `UptimeLabels` | – | The texts of [`HeartbeatBar`](monitoring.md#heartbeatbar), [`MonitorRow`](monitoring.md#monitorrow), [`UptimeBars`](monitoring.md#uptimebars) and [`UptimeStat`](monitoring.md#uptimestat). |
| `userMenu` | `UserMenuLabels` | – | The texts of [`UserMenu`](overlays.md#usermenu). |
| `verticalNavigation` | `VerticalNavigationLabels` | – | The texts of [`VerticalNavigation`](navigation.md#verticalnavigation). |
| `videoEmbed` | `VideoEmbedLabels` | – | The texts of [`VideoEmbed`](media.md#videoembed). |
| `zoomBar` | `ZoomBarLabels` | – | The texts of [`ZoomBar`](forms.md#zoombar). |

### CosmosThemeChoice (type)

What a user can choose as a theme: a Cosmos theme, or `system` to follow
`prefers-color-scheme`. `system` is not a theme of its own (it has no CSS):
`applyAppearance` resolves it to the light or the dark theme.

```ts
type CosmosThemeChoice = 'light' | 'sand' | 'dark' | 'deep-blue' | 'system';
```
