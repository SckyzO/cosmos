import type {
  ChatbotLabels,
  ChatComposerLabels,
  ChatConversationListLabels,
  ChatMessageActionsLabels,
  ChatMessageLabels,
  ChatSourcesLabels,
  ChatSuggestionsLabels,
  ChatThreadLabels,
  ChatToolCallLabels,
  ChatTypingIndicatorLabels,
} from '../chat/labels';
import type { CommentComposerLabels, CommentLabels, CommentThreadLabels } from '../comments/labels';
import type {
  AuditDiffLabels,
  BarListLabels,
  CountdownLabels,
  EventCalendarLabels,
  IntegrationCardLabels,
  KanbanBoardLabels,
  KpiCardLabels,
  MiniCalendarLabels,
  PipelineStagesLabels,
  PlanCardLabels,
  TrendDeltaLabels,
} from '../data/labels';
import type { RichTextEditorLabels } from '../editor/labels';
import type { EmptyStateLabels, ErrorStateLabels, LoadingStateLabels } from '../feedback/labels';
import type {
  AvatarUploaderLabels,
  CalendarLabels,
  CardExpiryInputLabels,
  CardFieldsLabels,
  ColorInputLabels,
  ComboboxLabels,
  DatePickerLabels,
  DropzoneLabels,
  ErrorSummaryLabels,
  FileInputLabels,
  FormFooterLabels,
  IconPickerLabels,
  LineItemsLabels,
  MarkStylePickerLabels,
  MultiSelectLabels,
  NumberInputLabels,
  OtpInputLabels,
  PasswordInputLabels,
  PasswordPolicyLabels,
  PasswordStrengthLabels,
  PermissionGridLabels,
  PhoneInputLabels,
  RepeaterLabels,
  SearchInputLabels,
  SliderLabels,
  TagInputLabels,
  TimeRangeSelectLabels,
  UploadQueueLabels,
  ZoomBarLabels,
} from '../forms/labels';
import type {
  ShellLabels,
  SidebarLabels,
  SidebarToggleLabels,
  SiteFooterLabels,
  TopbarLabels,
} from '../layout/labels';
import type {
  ChecklistLabels,
  FileTileLabels,
  OutcomeListLabels,
  StackedListLabels,
} from '../lists/labels';
import type { JobLogLabels, LogViewerLabels } from '../logs/labels';
import type { MapMarkerListLabels, MapViewLabels } from '../map/labels';
import type {
  BreadcrumbLabels,
  NavbarLabels,
  PaginationLabels,
  RecordPagerLabels,
  StepperLabels,
  StickyScrollNavLabels,
  VerticalNavigationLabels,
} from '../navigation/labels';
import type {
  NewPasswordFormLabels,
  ResetPasswordFormLabels,
  SignInFormLabels,
  SignUpFormLabels,
  SocialAuthButtonsLabels,
  TwoStepVerificationLabels,
} from '../pages/labels';
import type {
  AppearanceLabels,
  AppearanceMenuLabels,
  AppearanceSettingsLabels,
  CustomizerLabels,
  LanguageMenuLabels,
} from '../settings/labels';
import type {
  HealthMatrixLabels,
  HealthCheckListLabels,
  HealthStatusLabels,
  HealthSummaryLabels,
  NodeGridLabels,
  NodeStateBarLabels,
  StaleBadgeLabels,
  StatusBadgeLabels,
} from '../status/labels';
import type {
  ActiveFiltersBarLabels,
  ColumnFilterDropdownLabels,
  ColumnHeaderLabels,
  DataTableLabels,
  RowActionsMenuLabels,
} from '../table/labels';
import type { SectionCardLabels } from '../templates/labels';
import type {
  AlertBannerLabels,
  AnnouncementBarLabels,
  AvatarGroupLabels,
  BackToTopFabLabels,
  CarouselLabels,
  ClipboardLabels,
  CodeBlockLabels,
  CommandPaletteLabels,
  CommandPaletteTriggerLabels,
  ConfirmationModalLabels,
  CookieBannerLabels,
  DrawerLabels,
  DropdownLabels,
  HelpOverlayLabels,
  LightboxLabels,
  ModalLabels,
  NotificationCardLabels,
  NotificationRowLabels,
  NotificationsPanelLabels,
  ProgressBarLabels,
  RatingLabels,
  RefreshButtonLabels,
  RowActionButtonLabels,
  SecretValueLabels,
  SpinnerLabels,
  StatefulSaveButtonLabels,
  TabsLabels,
  TagLabels,
  ThemeToggleLabels,
  ToasterLabels,
  TooltipHelpLabels,
  UnsavedIndicatorLabels,
  UserMenuLabels,
  VideoEmbedLabels,
} from '../ui/labels';
import type { UptimeLabels } from '../uptime/labels';

/**
 * Every text the components write themselves, one key per component, so an app translates them
 * once with `LabelsProvider`. A text that holds a value is a function of it, so word order and
 * plurals stay with the app: `breadcrumb.showHidden: (count) => …`.
 *
 * `englishLabels` holds the defaults, a starting point for a translation, but for `mapMarkerList`,
 * `mapView` and `richTextEditor`: the `/map` and `/editor` entries export theirs.
 */
export type CosmosLabels = {
  activeFiltersBar: ActiveFiltersBarLabels;
  alertBanner: AlertBannerLabels;
  announcementBar: AnnouncementBarLabels;
  /**
   * The names of the choices `AppearanceSettings`, `AppearanceMenu` and `Customizer` offer: themes,
   * accents, text sizes, densities, corners and motion.
   */
  appearance: AppearanceLabels;
  appearanceMenu: AppearanceMenuLabels;
  appearanceSettings: AppearanceSettingsLabels;
  auditDiff: AuditDiffLabels;
  avatarGroup: AvatarGroupLabels;
  avatarUploader: AvatarUploaderLabels;
  backToTopFab: BackToTopFabLabels;
  barList: BarListLabels;
  breadcrumb: BreadcrumbLabels;
  calendar: CalendarLabels;
  cardExpiryInput: CardExpiryInputLabels;
  cardFields: CardFieldsLabels;
  carousel: CarouselLabels;
  chatComposer: ChatComposerLabels;
  chatConversationList: ChatConversationListLabels;
  chatMessage: ChatMessageLabels;
  chatMessageActions: ChatMessageActionsLabels;
  chatSources: ChatSourcesLabels;
  chatSuggestions: ChatSuggestionsLabels;
  chatThread: ChatThreadLabels;
  chatToolCall: ChatToolCallLabels;
  chatTypingIndicator: ChatTypingIndicatorLabels;
  chatbot: ChatbotLabels;
  checklist: ChecklistLabels;
  clipboard: ClipboardLabels;
  codeBlock: CodeBlockLabels;
  colorInput: ColorInputLabels;
  columnFilterDropdown: ColumnFilterDropdownLabels;
  columnHeader: ColumnHeaderLabels;
  combobox: ComboboxLabels;
  commandPalette: CommandPaletteLabels;
  commandPaletteTrigger: CommandPaletteTriggerLabels;
  comment: CommentLabels;
  commentComposer: CommentComposerLabels;
  commentThread: CommentThreadLabels;
  confirmationModal: ConfirmationModalLabels;
  cookieBanner: CookieBannerLabels;
  countdown: CountdownLabels;
  customizer: CustomizerLabels;
  dataTable: DataTableLabels;
  datePicker: DatePickerLabels;
  drawer: DrawerLabels;
  dropdown: DropdownLabels;
  dropzone: DropzoneLabels;
  emptyState: EmptyStateLabels;
  errorState: ErrorStateLabels;
  errorSummary: ErrorSummaryLabels;
  eventCalendar: EventCalendarLabels;
  fileInput: FileInputLabels;
  fileTile: FileTileLabels;
  formFooter: FormFooterLabels;
  healthCheckList: HealthCheckListLabels;
  healthMatrix: HealthMatrixLabels;
  healthStatus: HealthStatusLabels;
  healthSummary: HealthSummaryLabels;
  helpOverlay: HelpOverlayLabels;
  iconPicker: IconPickerLabels;
  integrationCard: IntegrationCardLabels;
  jobLog: JobLogLabels;
  kanbanBoard: KanbanBoardLabels;
  kpiCard: KpiCardLabels;
  languageMenu: LanguageMenuLabels;
  lightbox: LightboxLabels;
  lineItemsEditor: LineItemsLabels;
  loadingState: LoadingStateLabels;
  logViewer: LogViewerLabels;
  mapMarkerList: MapMarkerListLabels;
  mapView: MapViewLabels;
  markStylePicker: MarkStylePickerLabels;
  miniCalendar: MiniCalendarLabels;
  modal: ModalLabels;
  multiSelect: MultiSelectLabels;
  navbar: NavbarLabels;
  newPasswordForm: NewPasswordFormLabels;
  nodeGrid: NodeGridLabels;
  nodeStateBar: NodeStateBarLabels;
  notificationCard: NotificationCardLabels;
  notificationRow: NotificationRowLabels;
  notificationsPanel: NotificationsPanelLabels;
  numberInput: NumberInputLabels;
  otpInput: OtpInputLabels;
  outcomeList: OutcomeListLabels;
  pagination: PaginationLabels;
  passwordInput: PasswordInputLabels;
  passwordPolicyChecker: PasswordPolicyLabels;
  passwordStrengthMeter: PasswordStrengthLabels;
  permissionGrid: PermissionGridLabels;
  phoneInput: PhoneInputLabels;
  pipelineStages: PipelineStagesLabels;
  planCard: PlanCardLabels;
  progressBar: ProgressBarLabels;
  rating: RatingLabels;
  recordPager: RecordPagerLabels;
  refreshButton: RefreshButtonLabels;
  repeater: RepeaterLabels;
  resetPasswordForm: ResetPasswordFormLabels;
  /**
   * The texts of `RichTextEditor`. Their English is `RICH_TEXT_EDITOR_LABELS`, from
   * `@sckyzo/cosmos-react/editor`: `englishLabels` does not hold it.
   */
  richTextEditor: RichTextEditorLabels;
  rowActionButton: RowActionButtonLabels;
  rowActionsMenu: RowActionsMenuLabels;
  searchInput: SearchInputLabels;
  secretValue: SecretValueLabels;
  sectionCard: SectionCardLabels;
  shell: ShellLabels;
  sidebar: SidebarLabels;
  sidebarToggle: SidebarToggleLabels;
  signInForm: SignInFormLabels;
  signUpForm: SignUpFormLabels;
  siteFooter: SiteFooterLabels;
  slider: SliderLabels;
  socialAuthButtons: SocialAuthButtonsLabels;
  spinner: SpinnerLabels;
  stackedList: StackedListLabels;
  staleBadge: StaleBadgeLabels;
  statefulSaveButton: StatefulSaveButtonLabels;
  statusBadge: StatusBadgeLabels;
  stepper: StepperLabels;
  stickyScrollNav: StickyScrollNavLabels;
  tabs: TabsLabels;
  tag: TagLabels;
  tagInput: TagInputLabels;
  themeToggle: ThemeToggleLabels;
  timeRangeSelect: TimeRangeSelectLabels;
  toaster: ToasterLabels;
  tooltipHelp: TooltipHelpLabels;
  topbar: TopbarLabels;
  trendDelta: TrendDeltaLabels;
  twoStepVerificationForm: TwoStepVerificationLabels;
  unsavedIndicator: UnsavedIndicatorLabels;
  uploadQueue: UploadQueueLabels;
  uptime: UptimeLabels;
  userMenu: UserMenuLabels;
  verticalNavigation: VerticalNavigationLabels;
  videoEmbed: VideoEmbedLabels;
  zoomBar: ZoomBarLabels;
};
