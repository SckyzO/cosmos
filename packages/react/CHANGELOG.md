# Changelog

All notable changes to `@sckyzo/cosmos-react` are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.26.0](https://github.com/SckyzO/cosmos/compare/@sckyzo/cosmos-react@0.25.0...@sckyzo/cosmos-react@0.26.0) (2027-01-02)


### Features

* **react:** add SplitButton ([8740a80](https://github.com/SckyzO/cosmos/commit/8740a804875b177998fe7542b92ad9f313f2936b)), refs [#935](https://github.com/SckyzO/cosmos/issues/935)
* **react:** show the time a toast has left ([a2d4def](https://github.com/SckyzO/cosmos/commit/a2d4def6742fb7acd152adab1a753dac8ac93967)), refs [#929](https://github.com/SckyzO/cosmos/issues/929)


### Bug Fixes

* **react:** keep a log where it is when its height changes ([8e15032](https://github.com/SckyzO/cosmos/commit/8e150329e150c7888f6d879ec434e3be8594fdcf)), refs [#941](https://github.com/SckyzO/cosmos/issues/941)
* **react:** keep a margin of its own under the field of CommentComposer ([0f1aa7b](https://github.com/SckyzO/cosmos/commit/0f1aa7b198da9073d2e8b7f0a7aa4d355ae89794)), refs [#936](https://github.com/SckyzO/cosmos/issues/936)
* **react:** keep Enter on a log line from pressing what it opens ([3f53a4b](https://github.com/SckyzO/cosmos/commit/3f53a4b903f7f83902f25d989d40d8042f8b44a7)), refs [#934](https://github.com/SckyzO/cosmos/issues/934)
* **react:** keep no empty line under a Textarea or a RichTextEditor ([d08914c](https://github.com/SckyzO/cosmos/commit/d08914c4a533563069c0a497f3eb6f835898246f)), refs [#936](https://github.com/SckyzO/cosmos/issues/936)
* **react:** leave the host's ref alone when a component renders again ([29db352](https://github.com/SckyzO/cosmos/commit/29db352e3510b23b2da5a61455fd2e0b3ad46175)), refs [#936](https://github.com/SckyzO/cosmos/issues/936)
* **react:** let a search leave a LogViewer where it is ([8faf1ed](https://github.com/SckyzO/cosmos/commit/8faf1edeb4116c570c04363065b80937bb1414a4)), refs [#941](https://github.com/SckyzO/cosmos/issues/941)
* **react:** let the reader leave the end of a log as it moves ([fc46c40](https://github.com/SckyzO/cosmos/commit/fc46c40741fc7e412e56a65b60b0403b8ecbba87)), refs [#941](https://github.com/SckyzO/cosmos/issues/941)
* **react:** put a banner's action under its message when it doesn't fit ([05f1e5d](https://github.com/SckyzO/cosmos/commit/05f1e5dc7c2022467351b7371bf177a100184064))
* **react:** put a card's action under its title when the two don't fit ([1ee872a](https://github.com/SckyzO/cosmos/commit/1ee872ab6b4e129638369b53640000e163561b94)), refs [#930](https://github.com/SckyzO/cosmos/issues/930)
* **react:** put a form row's control under its label when the two don't fit ([2eab86c](https://github.com/SckyzO/cosmos/commit/2eab86c2038376af9ed1eb7dd13eb862bf37f5ed))
* **react:** put an inline panel's action under its text when it doesn't fit ([022fc43](https://github.com/SckyzO/cosmos/commit/022fc43e5c7ea9e91d0a10578c54875c5d6b5950))

## [0.25.0](https://github.com/SckyzO/cosmos/compare/@sckyzo/cosmos-react@0.24.0...@sckyzo/cosmos-react@0.25.0) (2027-01-01)


### ⚠ BREAKING CHANGES

* **react:** `CarouselRoot` and `StepperRoot` are no longer exported. Use `Carousel` and `Stepper`, which take the same props.

### Bug Fixes

* **react:** draw the DataTable tab counts with the Tabs badge ([6cb6067](https://github.com/SckyzO/cosmos/commit/6cb60678a4f105d22945ec8277bd092d518edf66))
* **react:** make the idle tab count stand out in dark themes ([bc0d847](https://github.com/SckyzO/cosmos/commit/bc0d8479633dd697036f8e56a90b8f12042f48f3))
* **react:** render a page with an open overlay on a server ([3cc04f2](https://github.com/SckyzO/cosmos/commit/3cc04f2a22489a99ae1beb04f6b895bbd66cc544))
* **react:** show no chip for a DataTable filter with no value ([f1ed076](https://github.com/SckyzO/cosmos/commit/f1ed07684301d2399d41ae149cee5abfd5d76a0f))


### Code Refactoring

* **react:** keep the roots of Carousel and Stepper private ([5297992](https://github.com/SckyzO/cosmos/commit/5297992198e5dd1753e4dc064a5df4d5c6514042))

## [0.24.0](https://github.com/SckyzO/cosmos/compare/@sckyzo/cosmos-react@0.23.0...@sckyzo/cosmos-react@0.24.0) (2027-01-01)


### Features

* **react:** export the types the public props name ([20265b2](https://github.com/SckyzO/cosmos/commit/20265b2185018ada7db4088033933fe1fb092c1d))
* **react:** give the labelled Clipboard the looks of Button ([1920bd9](https://github.com/SckyzO/cosmos/commit/1920bd9459bd154c9742a1794380a6ecda418ad4))
* **react:** let a NotificationRow say it has nothing to open ([9142b06](https://github.com/SckyzO/cosmos/commit/9142b066d51270f8443c47b583f7e2ef02e651f2))
* **react:** show a KanbanBoard whose cards do not move ([ebf5efb](https://github.com/SckyzO/cosmos/commit/ebf5efbc2dc16621a1e537a35c6e5a364799199c))


### Bug Fixes

* **react:** center NodeGrid's dashed marks to the pixel ([0718991](https://github.com/SckyzO/cosmos/commit/07189912de2545e3fd04f05fa6708645a49496af)), refs [#855](https://github.com/SckyzO/cosmos/issues/855)
* **react:** darken the Carousel arrows over a light slide ([d503312](https://github.com/SckyzO/cosmos/commit/d503312b9b42878a1191e907fa76e68d1c1badf1))
* **react:** draw the focus rings of days, cards and carousels apart ([96db98e](https://github.com/SckyzO/cosmos/commit/96db98ee9856464257c7c19e778815783db154dc))
* **react:** empty a DatePicker whose app clears its date ([462dce8](https://github.com/SckyzO/cosmos/commit/462dce88cecd6ab779fe9b1a5919613659023d68))
* **react:** fade the page header of DataTable with its rows ([c24ebcc](https://github.com/SckyzO/cosmos/commit/c24ebcc562884738afad9302e94808376989ca03))
* **react:** fit Pagination to its container ([5d6dd01](https://github.com/SckyzO/cosmos/commit/5d6dd0138d5bef8e679df8f1be8a7318c711b698)), refs [#876](https://github.com/SckyzO/cosmos/issues/876)
* **react:** keep a KpiCard's intent color on its border on hover ([dca360b](https://github.com/SckyzO/cosmos/commit/dca360bca97ac7252f63d10db5832e6cfe2768a1)), refs [#895](https://github.com/SckyzO/cosmos/issues/895)
* **react:** keep ClipboardProps a plain object type ([0559340](https://github.com/SckyzO/cosmos/commit/05593407e7613a5be58451d265086cd8057cae58))
* **react:** keep the files of a disabled Dropzone ([0e48ada](https://github.com/SckyzO/cosmos/commit/0e48adaecae876aac153b6f7e720473261873d98))
* **react:** keep the focus ring of crumbs and events in view ([373b551](https://github.com/SckyzO/cosmos/commit/373b5518ff8b002216994776cc3455d664c3d944))
* **react:** keep the ring of a picked swatch in forced colors ([8b937cd](https://github.com/SckyzO/cosmos/commit/8b937cd147f26c3b62e5193b87f315c052dd9acb))
* **react:** lighten the red and blue HealthDot on dark tooltips ([81570a5](https://github.com/SckyzO/cosmos/commit/81570a53d23045e08d85a8ba7054531aa2493301)), refs [#875](https://github.com/SckyzO/cosmos/issues/875)
* **react:** mark the current Carousel thumbnail in forced colors ([cad95a9](https://github.com/SckyzO/cosmos/commit/cad95a9f22d007149a834d320525a2325fac74be))
* **react:** show initials when the photo of a Blockquote fails ([2b26417](https://github.com/SckyzO/cosmos/commit/2b2641791a0051603231da012825f2f846be2ae4))
* **react:** show one ring on the current Lightbox thumbnail ([f28e87c](https://github.com/SckyzO/cosmos/commit/f28e87cb39e12e2e4edc30cb9b61f9ddd1e00470))
* **react:** show the active tab when Tabs first appears ([55b4c41](https://github.com/SckyzO/cosmos/commit/55b4c417d4151a76b52505507645a44c828607c2))
* **react:** show the chevron and the focus of a filled Sidebar row ([a5cf43b](https://github.com/SckyzO/cosmos/commit/a5cf43b8d6ada11ed4783cb023bb7dc1e8e7e81f))
* **react:** show the colors of ColorInput in forced colors ([802f63d](https://github.com/SckyzO/cosmos/commit/802f63d81c1e6b165f022ab13df95ebbd6d7fc3a))
* **react:** size the sheet behind the header as it is laid out ([3dbe1cd](https://github.com/SckyzO/cosmos/commit/3dbe1cde6d9a1226e978c84b0674e6747f47cd55))
* **react:** tell the picked swatch and thumbnail from keyboard focus ([9d3440c](https://github.com/SckyzO/cosmos/commit/9d3440c89183923d436437c5382ab6cf1d087c30))
* **react:** wrap the ConfirmationModal footer on narrow screens ([17bdb77](https://github.com/SckyzO/cosmos/commit/17bdb77838121f34c248595b43e841f9d631c609))

## [0.23.0](https://github.com/SckyzO/cosmos/compare/@sckyzo/cosmos-react@0.22.0...@sckyzo/cosmos-react@0.23.0) (2026-12-31)


### ⚠ BREAKING CHANGES

* **react:** an open panel is held by a <div> of its own, in the landmark or at the end of <body>: neither "main > [role=menu]" nor "body > [role=menu]" finds it.
* **react:** an open Tooltip, Menu, Dropdown, Popover or any other panel that opens next to its trigger is no longer a child of <body> but of the landmark of its trigger (main, nav, aside...), just before its last child; a selector such as "body > [role=menu]" no longer finds it. It is in the browser's top layer, in front of the whole page whatever the z-index, a toast included; to keep something in front of it, show it as a popover. A closed Tooltip is display: none, so getByRole('tooltip') finds it only with { hidden: true }, and it is mounted anew when it opens and when it closes, so look it up again rather than keep the element.

### Features

* **react:** add "Select all" above DataTable's cards ([debe68f](https://github.com/SckyzO/cosmos/commit/debe68f4579c5d936dfab2c2d56ca7c9cf710361)), refs [#848](https://github.com/SckyzO/cosmos/issues/848)
* **react:** add a least width to ProgressBar's parts ([68a0110](https://github.com/SckyzO/cosmos/commit/68a0110463ecae6e34369676687d123f51389790))
* **react:** cap the cards a KpiGrid row holds ([13c4ea4](https://github.com/SckyzO/cosmos/commit/13c4ea4588c6ffa4d339797729cc1b1387b029ca))
* **react:** export buttonClass for a link that looks like a button ([c300583](https://github.com/SckyzO/cosmos/commit/c30058300922be1e07942e7d84b9ff5810a5c0c7))
* **react:** export iconButtonClass for a control that draws its own button ([e42dc6e](https://github.com/SckyzO/cosmos/commit/e42dc6e0dccc12c2ac7aaf4218b6ab2e291c71ae))
* **react:** export sonner's stylesheet as toaster.css ([c150adb](https://github.com/SckyzO/cosmos/commit/c150adb9eb7c4f1da4ea5959f678931550c33126))
* **react:** give Drawer.Header a ref on its title ([cae9d87](https://github.com/SckyzO/cosmos/commit/cae9d876e06a07f18a679f0b4c32beb7d22ccfe0))
* **react:** give ProgressBar's parts info and a color of their own ([b0d1a57](https://github.com/SckyzO/cosmos/commit/b0d1a57b9316ff94366706f98765ac9b1599473e))
* **react:** hand data-* attributes on from KpiCard, BarList and NodeGrid ([c2faf95](https://github.com/SckyzO/cosmos/commit/c2faf95b0b03b3f7e34f3739e8e96edfbccc2945))
* **react:** highlight some checks of a HealthCheckList ([cb6b401](https://github.com/SckyzO/cosmos/commit/cb6b4018acc893617826f3e140f7d43dc56c65e4))
* **react:** keep DataTable's header in view as the page scrolls ([375508c](https://github.com/SckyzO/cosmos/commit/375508c4a6e99efc838875a3b13df99e393b8957))
* **react:** let DataTable go back to its first row on a change ([49eba87](https://github.com/SckyzO/cosmos/commit/49eba8778ca92d53804e10cdb59409b75a87f8d5)), refs [#848](https://github.com/SckyzO/cosmos/issues/848)
* **react:** let KpiCard's trailing node go under the label ([de67397](https://github.com/SckyzO/cosmos/commit/de673975fbed19df6dbb6885bd23d3a829c2b09b))
* **react:** let SignInForm drop the e-mail field and the remember box ([50a24e4](https://github.com/SckyzO/cosmos/commit/50a24e4af0ca041f321d9a0684938e96d1289e54))
* **react:** let StackedList.Item open its link with `target` ([4cb0c9e](https://github.com/SckyzO/cosmos/commit/4cb0c9e510026f2f6e339972b8bebbd7e7c99359))
* **react:** let Table leave its frame to the card around it ([815a863](https://github.com/SckyzO/cosmos/commit/815a8630e949edb992d51914c39b6883dbc0a601)), refs [#848](https://github.com/SckyzO/cosmos/issues/848)
* **react:** make a state's title a heading with `as` ([9586733](https://github.com/SckyzO/cosmos/commit/9586733787dc44120d600dff50669bede07396de))
* **react:** show the whole of a target HealthCheckList cuts ([0081ffa](https://github.com/SckyzO/cosmos/commit/0081ffa892b4a96db420751eb390db63bfc0e616))
* **react:** take the page back to the top of a DataTable it scrolls ([f3fc1ac](https://github.com/SckyzO/cosmos/commit/f3fc1ac8c55334705645a2fd193ee7d33bf1d500))
* **react:** tell bulkActions how many selected rows are hidden ([c4b5b15](https://github.com/SckyzO/cosmos/commit/c4b5b15c0331cc97c272fef362c773a807e46db9)), refs [#848](https://github.com/SckyzO/cosmos/issues/848)


### Bug Fixes

* **react:** center DataTable's error and empty states in view ([1d5bac1](https://github.com/SckyzO/cosmos/commit/1d5bac162eb1da4612d38eb50a4b79351ee399db)), refs [#848](https://github.com/SckyzO/cosmos/issues/848)
* **react:** centre the marker dot of NodeGrid on its mark ([cd998e8](https://github.com/SckyzO/cosmos/commit/cd998e867e3371970e39b7aab065607ce2a4991a))
* **react:** copy Customizer's config over plain http, show a failure ([35c829b](https://github.com/SckyzO/cosmos/commit/35c829b56800cefb5b52d19090346651c387a210)), refs [#832](https://github.com/SckyzO/cosmos/issues/832)
* **react:** draw a Tabs.Panel without its tab as a plain box ([20eff55](https://github.com/SckyzO/cosmos/commit/20eff55f22301367c7569f0556bfa35b3f2876c3))
* **react:** draw open panels in the landmark of their trigger ([80212a3](https://github.com/SckyzO/cosmos/commit/80212a337d7537b2c341c4acaadc78dc754e38e8))
* **react:** drop TagInput's moot error, give the typed text ([6d36e04](https://github.com/SckyzO/cosmos/commit/6d36e04e39f51f8319f5aa236176981461cd0c7e)), refs [#831](https://github.com/SckyzO/cosmos/issues/831)
* **react:** follow a trigger its scroller cuts ([c7ab8e8](https://github.com/SckyzO/cosmos/commit/c7ab8e8fcdb0a6e3972abb0d8db468e0cb8f53d2)), refs [#868](https://github.com/SckyzO/cosmos/issues/868)
* **react:** give the focus back to an SVG element that opened an overlay ([c4d610c](https://github.com/SckyzO/cosmos/commit/c4d610c02d1a71ff15abc2d64b875319c0b81661))
* **react:** hold the page header's columns, focus and reload ([f06a12d](https://github.com/SckyzO/cosmos/commit/f06a12df7cab1f41c36b0e00cacbf4ccf982a494))
* **react:** keep a focused DataTable row clear of the header ([160ac77](https://github.com/SckyzO/cosmos/commit/160ac7732ed148d78101ea9073f75eeb1c2a78f5)), refs [#848](https://github.com/SckyzO/cosmos/issues/848)
* **react:** keep a table's reload spinner in view on a phone ([0b8c378](https://github.com/SckyzO/cosmos/commit/0b8c378b6cb95a69df13e117a2c2cc24279f27d6)), refs [#870](https://github.com/SckyzO/cosmos/issues/870)
* **react:** keep an open panel beside a trigger that moves ([0e9b4f1](https://github.com/SckyzO/cosmos/commit/0e9b4f1f7c578efcf02113f802f7c8414cd8a2cc))
* **react:** keep an open panel when its landmark moves ([118152f](https://github.com/SckyzO/cosmos/commit/118152fd4d8713332cf82720f63d90949030babf))
* **react:** keep nested panels open when their landmark moves ([a572427](https://github.com/SckyzO/cosmos/commit/a5724276456c90e2facee3247a5aae4109c4384d))
* **react:** keep pinned columns in place in a table's loading rows ([95d9921](https://github.com/SckyzO/cosmos/commit/95d992130b22a631b819f5fd8289bc7bf260c570))
* **react:** keep the reload spinner inside the list of cards ([53b9b65](https://github.com/SckyzO/cosmos/commit/53b9b6501828af730a009be689418103effa6203))
* **react:** keep the toggle column in a table's loading rows ([6ecd6bc](https://github.com/SckyzO/cosmos/commit/6ecd6bcded80cb3f20d815fdd403f3d6c11edc85))
* **react:** let a table's header stay with the page in a card ([9527e04](https://github.com/SckyzO/cosmos/commit/9527e0433a53709166da3618111ac5d4e4cdd1a8))
* **react:** let an OptionCard's preview keep its own width ([59ec348](https://github.com/SckyzO/cosmos/commit/59ec348be5d5ecfc1ee3a90950e6cb1c9b2d5528)), refs [#844](https://github.com/SckyzO/cosmos/issues/844)
* **react:** lighten red and blue marks on a dark tooltip ([acfc807](https://github.com/SckyzO/cosmos/commit/acfc80702b3b51801e510193eddf9d555e310da7))
* **react:** lighten violet, pink and indigo marks on a dark tooltip ([4d53dc5](https://github.com/SckyzO/cosmos/commit/4d53dc59a11d65e2a969c109fdbee575a888d9a8))
* **react:** measure a page header's table again when its rows change ([ca817ac](https://github.com/SckyzO/cosmos/commit/ca817ac67db7bd593b3c1c25585a6e66ab57a05f))
* **react:** pad the horizontal Modal.Alert on a phone ([e2f7add](https://github.com/SckyzO/cosmos/commit/e2f7add6b32f00e7fd569117d3e9f1c29ec4b54b))
* **react:** read a column's width in linear time ([14e652e](https://github.com/SckyzO/cosmos/commit/14e652e2c3d4963c4d77f732f4e39598f4e4f7c8))
* **react:** read OptionCard's description to a screen reader ([92e4e68](https://github.com/SckyzO/cosmos/commit/92e4e68db267af73013ec5c0bef51a1eae6ab114)), refs [#844](https://github.com/SckyzO/cosmos/issues/844)
* **react:** render a check's target without document.fonts ([f6783d1](https://github.com/SckyzO/cosmos/commit/f6783d1ff310bfcbeb6bf50f5e657306bb923fa9))
* **react:** render a check's target without ResizeObserver ([b10b2b1](https://github.com/SckyzO/cosmos/commit/b10b2b1559406ad600cdda3d16b644428e1f79df))
* **react:** say when Clipboard fails, and copy over plain http ([467a099](https://github.com/SckyzO/cosmos/commit/467a0992090f0eac0a0e055de39d9aaed406a0d8)), refs [#830](https://github.com/SckyzO/cosmos/issues/830)
* **react:** see a cell that changes under a page header ([4f01892](https://github.com/SckyzO/cosmos/commit/4f018926e11c9bf92a06032a77923dcbdcdafa40))
* **react:** show one cross in DataTable's search field ([acc8122](https://github.com/SckyzO/cosmos/commit/acc812295dc7aacbf7cd1cfe557e1fa46e0576f7)), refs [#828](https://github.com/SckyzO/cosmos/issues/828)
* **react:** take an unlinked Tooltip off the page while closed ([e5de8ee](https://github.com/SckyzO/cosmos/commit/e5de8ee3eea68c684bf0365b09a98bad5c4a90f1))

## [0.22.0](https://github.com/SckyzO/cosmos/compare/@sckyzo/cosmos-react@0.21.0...@sckyzo/cosmos-react@0.22.0) (2026-12-28)


### Features

* **react:** add a compact size to ActivityFeed ([7e2b4c6](https://github.com/SckyzO/cosmos/commit/7e2b4c60c83831cc3746fe6c5cbae84055817d92))


### Bug Fixes

* **react:** break a preset's long word on a phone ([cea66d7](https://github.com/SckyzO/cosmos/commit/cea66d7b058fb9246fba9c32626b375ba7599b98))
* **react:** centre the days under Calendar's month and year lists ([52fc36d](https://github.com/SckyzO/cosmos/commit/52fc36daa3d7f44710701644262d5f4bd60a8257))
* **react:** fit DatePicker's panel with presets on a phone ([925e34a](https://github.com/SckyzO/cosmos/commit/925e34a0b0e729f23d636507a068f9b0a894ec02))
* **react:** give a read-only Textarea the muted surface of Input ([16c8067](https://github.com/SckyzO/cosmos/commit/16c8067c60e79c7c45063cbbdb4aa35ecdccc087))
* **react:** keep OptionCard's border still when its action comes ([55dc67a](https://github.com/SckyzO/cosmos/commit/55dc67a73c4f23f7557d623fbcde47492671ab24))
* **react:** show the chevron of Calendar's month and year lists ([3e3551d](https://github.com/SckyzO/cosmos/commit/3e3551ddda11631e0ab0487c0bb20a70315b3d5c))

## [0.21.0](https://github.com/SckyzO/cosmos/compare/@sckyzo/cosmos-react@0.20.0...@sckyzo/cosmos-react@0.21.0) (2026-12-27)


### Features

* **react:** keep the badge's words and the focus in a narrow select ([aecd18d](https://github.com/SckyzO/cosmos/commit/aecd18d06ecc9c7ee85ae98e7f672d7033653c9f))
* **react:** let the host hold DataTable's "Show all" ([1597e38](https://github.com/SckyzO/cosmos/commit/1597e381dfcd5e25bd55ca0c4ba79195c7fc1fe5))
* **react:** name the Modal body while it is a Tab stop ([19ea481](https://github.com/SckyzO/cosmos/commit/19ea48173936af21232d9b74413480c7b8db216f))


### Bug Fixes

* **react:** give SegmentedControl's ref to the app's first effect ([a333536](https://github.com/SckyzO/cosmos/commit/a333536e9c0edb3bf313b366bb4cd7ff34fb035b))
* **react:** give the focus back right when a palette closes a Modal ([99a10ca](https://github.com/SckyzO/cosmos/commit/99a10ca191dab1c885322a6c5d318b15511b17a2))
* **react:** hide the arrow of a panel that scrolls ([aed9c8c](https://github.com/SckyzO/cosmos/commit/aed9c8c1bbefda9628ebe64dde95b9f50ba0015e))
* **react:** keep a Modal's initialFocus when a palette opens it ([bd5075d](https://github.com/SckyzO/cosmos/commit/bd5075d47d69731b329305a3785074adabd4d637))
* **react:** keep a panel on the screen when no side has room for it ([c66e6bd](https://github.com/SckyzO/cosmos/commit/c66e6bd1bee477f91d9990b5410a35736dc67f3c))

## [0.20.0](https://github.com/SckyzO/cosmos/compare/@sckyzo/cosmos-react@0.19.0...@sckyzo/cosmos-react@0.20.0) (2026-12-27)


### Features

* **react:** let Enter send in CommentComposer with submitOnEnter ([c59b86e](https://github.com/SckyzO/cosmos/commit/c59b86e67444d59d02e9a3dea7aa05136b9182c4))


### Bug Fixes

* **react:** leave the focus in use when a comment is refused ([61e551b](https://github.com/SckyzO/cosmos/commit/61e551b2de49f7d2a779a483230e1dbf46744d7e))

## [0.19.0](https://github.com/SckyzO/cosmos/compare/@sckyzo/cosmos-react@0.18.1...@sckyzo/cosmos-react@0.19.0) (2026-12-23)


### Bug Fixes

* **react:** don't submit a TimePicker's text that is no time ([c901bb7](https://github.com/SckyzO/cosmos/commit/c901bb7892b5a217f5e3a74b4ecf75baca5df35b))

## [0.18.1](https://github.com/SckyzO/cosmos/compare/@sckyzo/cosmos-react@0.18.0...@sckyzo/cosmos-react@0.18.1) (2026-12-23)


### Bug Fixes

* **react:** keep a TimePicker's own aria-invalid ([3515f3f](https://github.com/SckyzO/cosmos/commit/3515f3fa95ba3b6e41f7549283d10e986df0dd14))

## [0.18.0](https://github.com/SckyzO/cosmos/compare/@sckyzo/cosmos-react@0.17.0...@sckyzo/cosmos-react@0.18.0) (2026-12-22)


### Features

* **react:** add a badge on PageHeader's title line ([c7ae5f6](https://github.com/SckyzO/cosmos/commit/c7ae5f61310fd2360f85f961cb195e92076dbe9d))
* **react:** add a solid look and a 2xs size to Avatar ([98bba3d](https://github.com/SckyzO/cosmos/commit/98bba3d1795faa2c1966ad4fb8cd7b42f657f91f))
* **react:** add a steps mode to ProgressBar ([ce3e01a](https://github.com/SckyzO/cosmos/commit/ce3e01af07541fa80ac62064b073d0a4104f2985))
* **react:** add a text form to StaleBadge ([c454167](https://github.com/SckyzO/cosmos/commit/c454167c7ec64aa52ea6778dacf90e0af8d8802f))
* **react:** add a timeZone prop to EventCalendar ([cbb7424](https://github.com/SckyzO/cosmos/commit/cbb74241f76aa3f4024b41df1c2297e3435a80c0)), refs [#747](https://github.com/SckyzO/cosmos/issues/747)
* **react:** add a tooltip to IconButton ([356d32b](https://github.com/SckyzO/cosmos/commit/356d32bd761cefabe6ee1c42ee46b0d73f220d94))
* **react:** add a violet category color and data attributes to Badge ([85fec8f](https://github.com/SckyzO/cosmos/commit/85fec8fd8fca2727a133af70fb7405d2ea292d2f))
* **react:** add a width prop to Drawer ([2a0ea20](https://github.com/SckyzO/cosmos/commit/2a0ea208f8b63de2ab1732edcd9508213b28f2dd))
* **react:** add an icon to Menu.Group ([59b7121](https://github.com/SckyzO/cosmos/commit/59b7121a83c401a9ae35bbad04df38bac24cc152))
* **react:** add an inline form to EmptyState ([4533315](https://github.com/SckyzO/cosmos/commit/4533315f4a900a07560883cbbe503cfbf93ef7ac))
* **react:** add an ordered StackedList and a compact density ([067085f](https://github.com/SckyzO/cosmos/commit/067085f34abea9cc65a2083a9bdc80c5430f936c))
* **react:** add Checklist ([2d6dc56](https://github.com/SckyzO/cosmos/commit/2d6dc56996ef27757289e289aef1732c311def07))
* **react:** add DescriptionList's columns layout and divided ([f44fefc](https://github.com/SckyzO/cosmos/commit/f44fefcd3df8897eb867e5756aa2f3611e2918dc))
* **react:** add intent to SectionLabel ([40cbaba](https://github.com/SckyzO/cosmos/commit/40cbabac8546613797b728155ec68f6ccdee8d81))
* **react:** add OutcomeList ([8025b97](https://github.com/SckyzO/cosmos/commit/8025b9734792442fc72bd4a434addf4167c1848a))
* **react:** add rowIntent to DataTable for a band on a row ([2c114a7](https://github.com/SckyzO/cosmos/commit/2c114a78769d21316b2b01e9baeb60ea660d54f5))
* **react:** add SectionCard's xs size and a toggle before the title ([b9f2e9b](https://github.com/SckyzO/cosmos/commit/b9f2e9beed5993a36d88695a27d209918aa00447))
* **react:** add StateMark ([a892252](https://github.com/SckyzO/cosmos/commit/a892252610a6c1a58f48d7cc0b2eaf14903abc11))
* **react:** add StepMark ([c9df104](https://github.com/SckyzO/cosmos/commit/c9df104f11461032a74403280ba21860b9e4cfb1))
* **react:** add truncate and showZone to the log components ([9e4f028](https://github.com/SckyzO/cosmos/commit/9e4f028d0e0bb9c102f33decab98d56222b02897))
* **react:** add unitDisplay to RelativeTime ([69665b2](https://github.com/SckyzO/cosmos/commit/69665b2fae1748fc4893dbcfdb5f313a14459414))
* **react:** announce CommentComposer's error as it appears ([3479b06](https://github.com/SckyzO/cosmos/commit/3479b0665284ccde4d93155a8e33c71e0170f9fd)), refs [#749](https://github.com/SckyzO/cosmos/issues/749)
* **react:** declare ariaDescribedBy on Modal ([492f821](https://github.com/SckyzO/cosmos/commit/492f821b83b05067dde784729348a8cc0c4b202c))
* **react:** draw a disabled primary Button in a neutral grey ([8665a58](https://github.com/SckyzO/cosmos/commit/8665a587ce8ae7e9a46da122255fdd3d9017af38))
* **react:** draw an icon at the start of Select and on its options ([58fadfd](https://github.com/SckyzO/cosmos/commit/58fadfdf46327421affbf7eb7dea55877a72a1a2))
* **react:** give Card an intent, a tinted surface and border ([457d762](https://github.com/SckyzO/cosmos/commit/457d76255a457bbf0bbb718558ed9b161db70a52))
* **react:** give EventCalendar a ref to its hour grid ([0122948](https://github.com/SckyzO/cosmos/commit/01229487452ad392ff72097e4c9849f2ba3d7fbe)), refs [#747](https://github.com/SckyzO/cosmos/issues/747)
* **react:** keep a field's description under its error ([0af2d1e](https://github.com/SckyzO/cosmos/commit/0af2d1ea6d8d481941b3469e036626f9624c9ab2))
* **react:** keep the description of DatePicker and TimePicker ([6c8be4e](https://github.com/SckyzO/cosmos/commit/6c8be4e823fa7ad06a6ddd3eddb254ae36489aeb))
* **react:** keep words whole in narrow EventCalendar blocks ([52db01d](https://github.com/SckyzO/cosmos/commit/52db01d236926b132b5947a693dce17ef500bc0a)), refs [#747](https://github.com/SckyzO/cosmos/issues/747)
* **react:** let a SegmentedControl option be disabled, with a reason ([bd7eedd](https://github.com/SckyzO/cosmos/commit/bd7eedd73e0dcd59823002b7f70b36e1b678a04a))
* **react:** let a Spinner be decorative ([c142d09](https://github.com/SckyzO/cosmos/commit/c142d09101ec75e78a552183b31bb72e2355c420))
* **react:** let a TimePicker keep the room of a label it has not ([573565a](https://github.com/SckyzO/cosmos/commit/573565a91688b7abac4b97473373b1cf70fa879a)), refs [#747](https://github.com/SckyzO/cosmos/issues/747)
* **react:** let a Tooltip leave its trigger undescribed ([e750d7c](https://github.com/SckyzO/cosmos/commit/e750d7c8a8037d652bfc6c3bd41c0c71dede3543))
* **react:** let AlertBanner take role="status" ([0aa391a](https://github.com/SckyzO/cosmos/commit/0aa391a06f0726a0c59992c410810d9cb756e453)), refs [#732](https://github.com/SckyzO/cosmos/issues/732)
* **react:** let an AlertBanner hold blocks and announce nothing ([435260e](https://github.com/SckyzO/cosmos/commit/435260e45f0d06ee181cd42ed49ebf162dbe003d))
* **react:** let an OptionCard hold an action outside its radio ([7230f4d](https://github.com/SckyzO/cosmos/commit/7230f4d11c3ea6c48e2e97a6b97f53ce0718444b))
* **react:** let CommentComposer limit, refuse and keep one line ([e4212eb](https://github.com/SckyzO/cosmos/commit/e4212eb0b9acc80c83c9757f554e4d0e0a0e9633)), refs [#749](https://github.com/SckyzO/cosmos/issues/749)
* **react:** let DatePicker start its week on any day ([c96f4df](https://github.com/SckyzO/cosmos/commit/c96f4df70a7ae14925c5c8036647770a68df070c)), refs [#747](https://github.com/SckyzO/cosmos/issues/747)
* **react:** let Drawer's initialFocus name its title ([23033ab](https://github.com/SckyzO/cosmos/commit/23033abd952c123a2702185b10050f65ad719e72))
* **react:** let EventCalendar event titles wrap ([1e34545](https://github.com/SckyzO/cosmos/commit/1e3454557c82c500c7033f5e10f9401fd6c8b58e)), refs [#747](https://github.com/SckyzO/cosmos/issues/747)
* **react:** let EventCalendar offer only some views ([6cf233c](https://github.com/SckyzO/cosmos/commit/6cf233ca3d64032632621cd2d68c9e33dd97417f)), refs [#747](https://github.com/SckyzO/cosmos/issues/747)
* **react:** let KpiCard put labelTrailing at the end of its row ([fc52765](https://github.com/SckyzO/cosmos/commit/fc52765935da21a70c1828f89fc597c91d7139df))
* **react:** let KpiGrid take a smaller minimum card width ([aa1cbd4](https://github.com/SckyzO/cosmos/commit/aa1cbd469558ad8dfa48cde58dc8ae76ae223d8f))
* **react:** let PipelineStages clear its pick with clearable ([ffa61c9](https://github.com/SckyzO/cosmos/commit/ffa61c90eff657e3c60641b86b0d9b4d960e7207))
* **react:** let SegmentedControl become a Select below sm ([df6dfb2](https://github.com/SckyzO/cosmos/commit/df6dfb200b5ec7aeca1d97cced0828e4ab80324c)), refs [#731](https://github.com/SckyzO/cosmos/issues/731)
* **react:** let Tabs triggers be links to pages of their own ([b12adac](https://github.com/SckyzO/cosmos/commit/b12adace2e5a90293263e609fb9785bab249d3c5))
* **react:** let the label of Input and FormRow take a node ([a8579b8](https://github.com/SckyzO/cosmos/commit/a8579b847eae7656f217ea980f96014c514fbbfe))
* **react:** let TimePicker write its own time, with a list of times ([d405d47](https://github.com/SckyzO/cosmos/commit/d405d471dfc669df6243bb2b775cbe6a9b0896f6)), refs [#747](https://github.com/SckyzO/cosmos/issues/747)
* **react:** mark each DataTable row and card with data-row-key ([6b74b44](https://github.com/SckyzO/cosmos/commit/6b74b4444e4c70e19ce6d1b8b81f035f3a473ef7))
* **react:** set a described Menu.Item's name apart from its description ([083a265](https://github.com/SckyzO/cosmos/commit/083a265f3fc63803ae13f29e2c6f6d7cc45e7fdd))
* **react:** take returnFocus on Modal.Alert ([a3cd967](https://github.com/SckyzO/cosmos/commit/a3cd967ac7f794f260988befc6740c2779b10bbf))


### Bug Fixes

* **react:** cancel a pending tooltip show as a modal opens ([4b35db2](https://github.com/SckyzO/cosmos/commit/4b35db2a3bbba08c9918cb8dda93d5db3183247b))
* **react:** count a radio group as one stop in the focus trap ([d3b767c](https://github.com/SckyzO/cosmos/commit/d3b767c09d19232b7a47450adc00f465e4b8cf66))
* **react:** describe a drawer by its header's description ([57f97f8](https://github.com/SckyzO/cosmos/commit/57f97f8cacf697b7860a64009dbcffa6c36de077))
* **react:** describe a modal by its header's description ([5379cea](https://github.com/SckyzO/cosmos/commit/5379cea402cb25383e245a0a47cf3e1eb6d91513))
* **react:** describe a palette item by its description, not its name ([21495fc](https://github.com/SckyzO/cosmos/commit/21495fc69fa2f47cbbbde77957faf29db4489a76))
* **react:** hide a tooltip as a modal opens over it ([ac34403](https://github.com/SckyzO/cosmos/commit/ac344034b0ed5695f7cebd6bb1cb934a7314bfe2))
* **react:** keep a Checklist's text inside its column ([96a3bb4](https://github.com/SckyzO/cosmos/commit/96a3bb425069d27395bf634eef81a1eed4a45761))
* **react:** keep a gap between a long drawer title and its close button ([8d424a0](https://github.com/SckyzO/cosmos/commit/8d424a0f9cf09ee39780d0f614cf75a19ddc2f53))
* **react:** keep a long OutcomeList inside its scroller ([676ea4a](https://github.com/SckyzO/cosmos/commit/676ea4adf5675b67f585727796e76a309ef75f7e))
* **react:** keep a modal taller than the screen on it ([23f7134](https://github.com/SckyzO/cosmos/commit/23f713497cb6feb0412a79c104afabcd7a967bab))
* **react:** keep a Radio's description out of its accessible name ([ec7f7a9](https://github.com/SckyzO/cosmos/commit/ec7f7a9013599830278ec33e92e698144fcd1499))
* **react:** keep disabled palette items after the enabled ones ([aca0350](https://github.com/SckyzO/cosmos/commit/aca035010a8db226b91d312cf94d094c6f055a13))
* **react:** keep JobLog following when its text grows ([2ea5078](https://github.com/SckyzO/cosmos/commit/2ea5078fa0871eb48fc65b7215e3d88ec2d1ef7e)), refs [#785](https://github.com/SckyzO/cosmos/issues/785)
* **react:** keep link tabs on their page for clicks that open elsewhere ([5435eb0](https://github.com/SckyzO/cosmos/commit/5435eb044af55e2537fcae3ce8a48734d879dada))
* **react:** keep LogViewer following when its text grows ([bc5304c](https://github.com/SckyzO/cosmos/commit/bc5304c034545beb10029c8daf82efec64a4c619)), refs [#780](https://github.com/SckyzO/cosmos/issues/780)
* **react:** keep PipelineStages labels whole on narrow screens ([c9315ea](https://github.com/SckyzO/cosmos/commit/c9315eaa4a1ea03cd86920dc100aa4caf408aa62))
* **react:** keep the active option of a list in view ([a4beb95](https://github.com/SckyzO/cosmos/commit/a4beb952204ec27e4fd9c5e0021798d10539f7fa))
* **react:** keep the OptionCard radio when its action comes or goes ([1c6d627](https://github.com/SckyzO/cosmos/commit/1c6d62757a8f492938ffe520768fe3efc2577c2e))
* **react:** keep the page in the Tab order beside a non-modal drawer ([c791e8f](https://github.com/SckyzO/cosmos/commit/c791e8f57b541b607988c6e4732913fe21933e89))
* **react:** keep the Select ref attached and its icon on the pick ([ef3c8d6](https://github.com/SckyzO/cosmos/commit/ef3c8d6df69656b153d6c125a8455b17ea323688))
* **react:** keep the TimePicker's width and its format hint ([d2218c8](https://github.com/SckyzO/cosmos/commit/d2218c84bca20241065dbbbcd4d49e0fea8c9344)), refs [#747](https://github.com/SckyzO/cosmos/issues/747)
* **react:** keep what is typed and the form value right in TimePicker ([cce36c9](https://github.com/SckyzO/cosmos/commit/cce36c9854bf269f2fdfcffe725ac65e64d07435)), refs [#747](https://github.com/SckyzO/cosmos/issues/747)
* **react:** leave room for a zone such as GMT+9 before hydration ([df4de28](https://github.com/SckyzO/cosmos/commit/df4de28080982fc8a0197525dc8981a8b166f051))
* **react:** leave the host's order alone when the palette does not sort ([586fb5e](https://github.com/SckyzO/cosmos/commit/586fb5e65f19cca3c39e5fd3abca5c78c5a07f13))
* **react:** let a dialog opened as the palette closes keep the focus ([ca7aa97](https://github.com/SckyzO/cosmos/commit/ca7aa97516887b40d1ae15f386ed5bcac8c437d2))
* **react:** let a form in a modal keep its own layout ([d24a3ff](https://github.com/SckyzO/cosmos/commit/d24a3fffa46ec62dfc09915d1bfe3a63fad97085))
* **react:** let the parts of an Input label node flow as text ([60e83d9](https://github.com/SckyzO/cosmos/commit/60e83d989e70a3d39d0ba3104f5a26bde0cd5c83))
* **react:** lift the idle tab count to 4.5:1 in light themes ([aa0ae4e](https://github.com/SckyzO/cosmos/commit/aa0ae4e7dd116756065107a3e7aff063b6ea91d0))
* **react:** link a DatePicker's error to its trigger ([d20cca7](https://github.com/SckyzO/cosmos/commit/d20cca7c61907f0c4d27a0a1ccaf0f6b7b67f742)), refs [#747](https://github.com/SckyzO/cosmos/issues/747)
* **react:** list the matches from the top when text is typed ([8315ac0](https://github.com/SckyzO/cosmos/commit/8315ac00c8105775632bcc4e68d18b3c5eaf88ee))
* **react:** open the PhoneInput list on the current country ([0beb56f](https://github.com/SckyzO/cosmos/commit/0beb56f15c6c06b7445be9364aa40e1cdc18800b))
* **react:** open the TimePicker list on the time of the field ([6386288](https://github.com/SckyzO/cosmos/commit/63862881b4a8ddd9c25f093dc5749c05fcb70831))
* **react:** re-read the Select pick when its options change ([dabb8d4](https://github.com/SckyzO/cosmos/commit/dabb8d437e625d9d82f2516a2d92283a147931b7))
* **react:** wrap a long title in Drawer.Header instead of cutting it ([477c15c](https://github.com/SckyzO/cosmos/commit/477c15c431e58268850a6007a579ed86258f0dad))
* **react:** wrap the focus trap from any element inside it ([7c47e46](https://github.com/SckyzO/cosmos/commit/7c47e46740d1595bd4cd7d91b875a467b948b9c6))
* **react:** write one time format in every EventCalendar view ([cce84a2](https://github.com/SckyzO/cosmos/commit/cce84a2fc7a1b5008451bb505cf6519baa25384a)), refs [#747](https://github.com/SckyzO/cosmos/issues/747)

## [0.17.0](https://github.com/SckyzO/cosmos/compare/@sckyzo/cosmos-react@0.16.0...@sckyzo/cosmos-react@0.17.0) (2026-12-18)


### Features

* **react:** add IconPicker ([1453382](https://github.com/SckyzO/cosmos/commit/14533824a7de33c9fc70453eb15438847833e89e))
* **react:** commit a NumberInput on Enter and add a whole-number mode ([5b650ea](https://github.com/SckyzO/cosmos/commit/5b650eaae8cca995569e40ae40fb32dceadfea01))
* **react:** let StatefulSaveButton take a type and a description ([753e4eb](https://github.com/SckyzO/cosmos/commit/753e4eb895642d20dbceac80202d2bcaa3ce479b))
* **react:** put PageHeader's meta on a row of its own under the actions ([79399b7](https://github.com/SckyzO/cosmos/commit/79399b73e9c018af38cb833d598ba2f954f5f1f6))


### Bug Fixes

* **react:** drop the padding of a PageContainer inside another ([fbd724c](https://github.com/SckyzO/cosmos/commit/fbd724c11dd21ed2bf43f321762487ce816fbefd))
* **react:** keep the empty IconPicker status out of the panel flow ([be9d4ca](https://github.com/SckyzO/cosmos/commit/be9d4ca719271bd14bdd0e441537e0319a270bd2))
* **react:** let PageHeader's actions wrap on a narrow screen ([f490d4f](https://github.com/SckyzO/cosmos/commit/f490d4fb9995b8339746000ed29e6749b4f17324))
* **react:** name the IconPicker trigger by its field, then its icon ([0434340](https://github.com/SckyzO/cosmos/commit/0434340f4fd2b7b66406c807892b32d2fe8e3f8e))


### Performance Improvements

* **react:** match IconPicker names once per list ([077439a](https://github.com/SckyzO/cosmos/commit/077439ab77215edcb8dd9f699e8980ef87a0456d))

## [0.16.0](https://github.com/SckyzO/cosmos/compare/@sckyzo/cosmos-react@0.15.0...@sckyzo/cosmos-react@0.16.0) (2026-12-18)


### Miscellaneous Chores

* **@sckyzo/cosmos-react:** Synchronize cosmos versions

## [0.15.0](https://github.com/SckyzO/cosmos/compare/@sckyzo/cosmos-react@0.14.0...@sckyzo/cosmos-react@0.15.0) (2026-12-18)


### Features

* **react:** add a System switch to AppearanceSettings ([c008be2](https://github.com/SckyzO/cosmos/commit/c008be29d724159ad7643a479e147fccdbd7e29e))
* **react:** add NodeStateBar ([cfeddbb](https://github.com/SckyzO/cosmos/commit/cfeddbb89117a0198899320f016db90c93855095))
* **react:** add Repeater ([4424313](https://github.com/SckyzO/cosmos/commit/44243130564fe3935bd63f8fe187337b1a034048))
* **react:** crop and resize the picked avatar ([78f1f45](https://github.com/SckyzO/cosmos/commit/78f1f45bb5b9f1b8686893056d2b5701c0bd4b80))
* **react:** mark a tab with unsaved changes ([7fef369](https://github.com/SckyzO/cosmos/commit/7fef369ff7602685f484da836095a952e13cdc82))
* **react:** size the whole NumberInput with controlWidth ([001e548](https://github.com/SckyzO/cosmos/commit/001e54896ba382945cf0fd32fdcce49c1cf3979e))

## [0.14.0](https://github.com/SckyzO/cosmos/compare/@sckyzo/cosmos-react@0.13.0...@sckyzo/cosmos-react@0.14.0) (2026-12-15)


### Features

* **react:** add half and dashed fills to NodeGrid's marks ([7365a70](https://github.com/SckyzO/cosmos/commit/7365a70bd4e97ba18d70a57d5ffc37adbd3435de))
* **react:** add MarkStylePicker ([44f9ae7](https://github.com/SckyzO/cosmos/commit/44f9ae7c5be4d5ba24e0fd3c35df5a2ce83d9752))
* **react:** add orange, pink and indigo to NodeGrid ([af08f7b](https://github.com/SckyzO/cosmos/commit/af08f7bdd72cb62ee86bf1a88aa34efd086cb10e))


### Bug Fixes

* **react:** draw a stored MarkStyle with an unknown part ([8c52003](https://github.com/SckyzO/cosmos/commit/8c5200302d47136b6d0f16869c9db21a5b93b72f))
* **react:** keep MarkStylePicker's trigger one width ([6421837](https://github.com/SckyzO/cosmos/commit/6421837a4754dcdca07f4990370cc521bdbb9ac3))
* **react:** keep NodeGrid's small dashed marks in shape in Firefox ([23cbf3d](https://github.com/SckyzO/cosmos/commit/23cbf3dc28234ad75775c1116ab899ccb2ba5d5c))
* **react:** paint an unknown NodeGrid fill as solid ([2449f35](https://github.com/SckyzO/cosmos/commit/2449f355b16f8361f4371d99f18ee105b6a8ba6d))

## [0.13.0](https://github.com/SckyzO/cosmos/compare/@sckyzo/cosmos-react@0.12.0...@sckyzo/cosmos-react@0.13.0) (2026-12-15)


### ⚠ BREAKING CHANGES

* **react:** a HealthCheckList between 30rem and 48rem wide lays each check on two lines (status, name, latency and time; then target and message) instead of stacking every part.
* **react:** a Toggle is named by its label alone; its description is its accessible description. A test that finds a switch by its label and description together must use the label.
* **react:** Shell renders a "Skip to content" link as the first tab stop of the page. Pass skipLink={false} to keep the tab order as it was.
* **react:** HelpOverlay draws a key that is a lone letter in the case it is written: 's' shows "s", no longer "S". Write 'S' to keep a capital. A letter after a modifier stays in capitals.

### Features

* **react:** add a description line to Menu.Item ([0e62a08](https://github.com/SckyzO/cosmos/commit/0e62a088d5dfa409f3b7fcee012fb80273cded59))
* **react:** add a node after KpiCard's label ([c6d5427](https://github.com/SckyzO/cosmos/commit/c6d542768351dd621ce18195198feb7f3927fc65))
* **react:** add a skip link to Shell ([7d7044b](https://github.com/SckyzO/cosmos/commit/7d7044bf4e503f65bb4009d5ece10424a2cd46c4))
* **react:** add a vertical StickyScrollNav ([39f7062](https://github.com/SckyzO/cosmos/commit/39f7062eecbdff2691989a64d192a6bf79f39a32))
* **react:** add an info icon to TooltipHelp ([14aab0e](https://github.com/SckyzO/cosmos/commit/14aab0efcf29c12626af91033814b5080d3ac662))
* **react:** add initialFocus and returnFocus to the modal dialogs ([e75febe](https://github.com/SckyzO/cosmos/commit/e75febec80279266b14c85d5143380ca67b7ebc0))
* **react:** add KpiGrid ([80d7d41](https://github.com/SckyzO/cosmos/commit/80d7d4105aed6a76d2b79fb0ba8e0396d88c36c5))
* **react:** add TimeRangeSelect ([441964d](https://github.com/SckyzO/cosmos/commit/441964d54d081b3eaaf45026f13ba5b7049b87a3))
* **react:** add useShortcut and export the hotkey helpers ([a701b07](https://github.com/SckyzO/cosmos/commit/a701b07140c948458c2f63bf5c68efb8430b6926))
* **react:** draw Menu.Trigger as a Button ([29db769](https://github.com/SckyzO/cosmos/commit/29db769d5b534623219fdeefaad614707116ca95))
* **react:** export IconButton with an outline style and a 40px size ([2ce6ec7](https://github.com/SckyzO/cosmos/commit/2ce6ec7d9e3d289ce4cd0fe100ab3942708b45ae))
* **react:** export StaleBadge with fresh and never-answered states ([dd5e124](https://github.com/SckyzO/cosmos/commit/dd5e1240dc2dd3dfa06471da1d9298417b0d04ed))
* **react:** keep a lone letter's case in HelpOverlay key caps ([79de47e](https://github.com/SckyzO/cosmos/commit/79de47e7478ec1d78f67aeb6248d285ec2c4b519))
* **react:** lay HealthCheckList rows on two lines at a middle width ([16537e0](https://github.com/SckyzO/cosmos/commit/16537e09c0f969579d14a470839da0a1961d9def))
* **react:** let DataTable sit in a card of the host's ([b4086f3](https://github.com/SckyzO/cosmos/commit/b4086f3ea0e1f1985e3aaf2219c238486a11cc3f))
* **react:** let FormRow name and describe any control ([3487b9c](https://github.com/SckyzO/cosmos/commit/3487b9cd5c487a15cb767ffbe09bafea06966616))
* **react:** let HealthCheckList sit in a card of the host's ([58426c2](https://github.com/SckyzO/cosmos/commit/58426c2203a8c4f95e9451faa2e959de9d8341ea))
* **react:** let NodeGrid keep the case of its group labels ([7687717](https://github.com/SckyzO/cosmos/commit/7687717f72f1285a7cecec321546049e3dace0fb))
* **react:** make FormFooter sticky and describe its submit button ([6042037](https://github.com/SckyzO/cosmos/commit/6042037bbcb8db2c2803a13e91975d526a043655))
* **react:** open a LogViewer line with a click ([630608b](https://github.com/SckyzO/cosmos/commit/630608ba77ad05f5535f2991afc9861fa62fd619))
* **react:** pass data attributes through SearchInput and DataTable ([cdb9a67](https://github.com/SckyzO/cosmos/commit/cdb9a67503299a96d0c6a95994e3b5b484185e44))
* **react:** take an id on SectionCard ([af4cb40](https://github.com/SckyzO/cosmos/commit/af4cb40dbe2292b4320485c112d8f3b340019a1e))


### Bug Fixes

* **react:** close the palette's panel at once so Escape reaches its dialog ([61a2d04](https://github.com/SckyzO/cosmos/commit/61a2d04153792492389c73cbc179e2a4757400a6))
* **react:** describe Modal.Alert by its message ([2919c2e](https://github.com/SckyzO/cosmos/commit/2919c2ee78494ba27fc440547457fbf4c3845659))
* **react:** draw the space bar's own key as a key cap ([25fcd98](https://github.com/SckyzO/cosmos/commit/25fcd9849d1da2ec8d33fef6f03206ba0eff1980))
* **react:** drop sequences that can no longer run from the open window ([c4ded0d](https://github.com/SckyzO/cosmos/commit/c4ded0dfa0df3b064cb4d49bc5da69d3c96742f1))
* **react:** fall back to the default focus when initialFocus refuses it ([65f2b53](https://github.com/SckyzO/cosmos/commit/65f2b5377a2dfa1d77287a8ccf9026df916e2585))
* **react:** focus the initialFocus of the render that opens the dialog ([ff3724d](https://github.com/SckyzO/cosmos/commit/ff3724dec3594902282af03eae7ed51a6ae982fc))
* **react:** give the focus back past a field that took it with autoFocus ([c4b2c85](https://github.com/SckyzO/cosmos/commit/c4b2c8513431873709be03dd1f303d6fd0b6b466))
* **react:** go back to page 1 when the host narrows a DataTable ([68432b4](https://github.com/SckyzO/cosmos/commit/68432b4b03f3b3c8888cf0cce5a3eab29188b52e))
* **react:** harden the LogViewer line click and its focus pin ([54ff887](https://github.com/SckyzO/cosmos/commit/54ff88786b8e642f0d27083f96a5d5354ff548ea))
* **react:** hear Escape from the moment an overlay opens ([69f76c8](https://github.com/SckyzO/cosmos/commit/69f76c839e40df25d15c7583d7e0d70014fa34cd))
* **react:** ignore IME composition and lock keys in useShortcut ([50aed28](https://github.com/SckyzO/cosmos/commit/50aed28ab6aadee3dd08f0cfda1bcf23bde5958b))
* **react:** jump at once under reduced motion and cap the vertical list ([3fe88e9](https://github.com/SckyzO/cosmos/commit/3fe88e9b2c10a99f9c8e53848f0a4926def9868d))
* **react:** keep a FormRow's description on a Textarea with its own ids ([ef375a4](https://github.com/SckyzO/cosmos/commit/ef375a4e2dc8bac63acba0e9dcdd83a3fa246bf5))
* **react:** keep a FormRow's names out of dialogs and panels ([878b319](https://github.com/SckyzO/cosmos/commit/878b319fd5d47fc69eb8f0c3cfdf5cfc5b313a4d))
* **react:** keep a KpiGrid card inside its cell ([c427382](https://github.com/SckyzO/cosmos/commit/c427382eed58ecc9ebbf7a377198f438bb9bf9c5))
* **react:** keep a Toggle's description out of its name ([a664237](https://github.com/SckyzO/cosmos/commit/a664237e03ecbd0bbb076ba9fad25732af58922c))
* **react:** keep buttonClass out of the package's public exports ([82a7212](https://github.com/SckyzO/cosmos/commit/82a7212c984e9837fa1aa9c5ea75a6522ed6e41e))
* **react:** keep HealthCheckList's line two inside its row ([ee0b27c](https://github.com/SckyzO/cosmos/commit/ee0b27cced317ba644b7c64108615705c3d405c5))
* **react:** keep rangeParts to a whole, positive count of seconds ([4dd6a04](https://github.com/SckyzO/cosmos/commit/4dd6a04b6735bcb2c196941647335580f834beb3))
* **react:** keep the button recipe in Button so one import ships one file ([8afde5b](https://github.com/SckyzO/cosmos/commit/8afde5b43c646e4488aa5529f59fa69eaeab6d65))
* **react:** keep the focus on the jump select of StickyScrollNav ([217b3a5](https://github.com/SckyzO/cosmos/commit/217b3a59e92d5b4261b0635b2c07fe8dc716d466))
* **react:** keep the host's page and tell it once on a DataTable reset ([6305f85](https://github.com/SckyzO/cosmos/commit/6305f8535ebeb4ada3a9ebee5e1a0924ac2e8012))
* **react:** keep the More trigger's icon at 16px in the top bar ([4c4301c](https://github.com/SckyzO/cosmos/commit/4c4301c8793392bddb99b198045a9bec97439ad0))
* **react:** land a section below the vertical nav's select bar ([f38a27b](https://github.com/SckyzO/cosmos/commit/f38a27b5bb6806d39851a041eb8350fcb5e256d0))
* **react:** leave custom text boxes, spin buttons, toolbars and checkboxes their keys ([e9ee7b4](https://github.com/SckyzO/cosmos/commit/e9ee7b4e620dd3d6ad679c9be6591c1ecd3c2b70))
* **react:** leave Escape to the open overlay in useShortcut ([0f92d8f](https://github.com/SckyzO/cosmos/commit/0f92d8fe2bca81cfe41f37a54fa607397ac6a33b))
* **react:** move FormRowContext to ui so Dialog ships no form module ([f74ac13](https://github.com/SckyzO/cosmos/commit/f74ac13537707f5a0e7a5c86526e85522be487f1))
* **react:** read a sticky FormFooter's offset and wrap buttons at the end ([3a4129d](https://github.com/SckyzO/cosmos/commit/3a4129dde23a39c6cf7d84fc9a918e9b1a349688))
* **react:** read the clock of StaleBadge from state, not the render ([6229b25](https://github.com/SckyzO/cosmos/commit/6229b2594793b8535600e9c6fb8d215b807d569e))
* **react:** read useShortcut's guards on the composed event target ([7256bee](https://github.com/SckyzO/cosmos/commit/7256bee4630d1d50f9183fe2e13f335516a94f51))
* **react:** return the focus past an opener that is gone ([aca0a0b](https://github.com/SckyzO/cosmos/commit/aca0a0bbd7df790054b8d30b1ba4d189dea63d20))
* **react:** silence a useShortcut registered in a closed overlay ([9c18c95](https://github.com/SckyzO/cosmos/commit/9c18c95d143068cb7d9783cfcf8d41bdde8110c1))
* **react:** warn when TimeRangeSelect gets a value that is no range ([3349b9b](https://github.com/SckyzO/cosmos/commit/3349b9b3703f95bc9bc1b55cb7640b7bb2753d3a))

## [0.12.0](https://github.com/SckyzO/cosmos/compare/@sckyzo/cosmos-react@0.11.0...@sckyzo/cosmos-react@0.12.0) (2026-12-13)


### ⚠ BREAKING CHANGES

* **react:** with `groupLayout="wrap"`, a group no longer takes the width of its marks on one line, and a big group no longer takes a line of its own because its marks do not fit on one. Mark the groups that should run full width with `wide: true`; every other group now shares its line at an equal width with the next ones and wraps its marks.

### Features

* **react:** export the classes of a NodeGrid state's look ([56ae367](https://github.com/SckyzO/cosmos/commit/56ae3678480f83fb98b01f24673b5da01fd30c60))
* **react:** share NodeGrid's wrap lines between groups at equal width ([d08a47f](https://github.com/SckyzO/cosmos/commit/d08a47f706fbec527bc33c9567b8d7c7c62ca966))

## [0.11.0](https://github.com/SckyzO/cosmos/compare/@sckyzo/cosmos-react@0.10.1...@sckyzo/cosmos-react@0.11.0) (2026-12-13)


### Features

* **react:** add group counts and a wrapping layout to NodeGrid ([afe2475](https://github.com/SckyzO/cosmos/commit/afe24750870fd801d4e9ca491c4a0727847baec0))
* **react:** give NodeGrid declared states, fills and markers ([83b4af3](https://github.com/SckyzO/cosmos/commit/83b4af35ef84f8e6e93455ff00963d707b3df5a5)), closes [#685](https://github.com/SckyzO/cosmos/issues/685)
* **react:** let a DataTable drop its pagination footer ([f610093](https://github.com/SckyzO/cosmos/commit/f610093c2f0515efc999062944c876a613b49e17)), closes [#686](https://github.com/SckyzO/cosmos/issues/686)
* **react:** let HealthCheckList widen its name column ([bdda004](https://github.com/SckyzO/cosmos/commit/bdda004f15f4eca98b048a1d04d33b909ef0bdc5)), closes [#684](https://github.com/SckyzO/cosmos/issues/684)
* **react:** let NodeGrid sit in a card of the host's ([6b8515f](https://github.com/SckyzO/cosmos/commit/6b8515f9d3fa65a61909201d5788a75aa64526eb))
* **react:** name the type of NodeGrid's group layout ([73568af](https://github.com/SckyzO/cosmos/commit/73568af654bc846342f501d4ab9d0621ebb9f925))


### Bug Fixes

* **react:** bring the OK and WARN marks to 3:1 in the light themes ([e3de958](https://github.com/SckyzO/cosmos/commit/e3de9580e8ad704b5a245999ad71c86ab780b528))
* **react:** keep Avatar's status dot in forced-colors mode ([551645a](https://github.com/SckyzO/cosmos/commit/551645ad056c5aacd37bc691c4251a8d4eb83c58))
* **react:** keep status marks in forced-colors mode ([2fbd5d8](https://github.com/SckyzO/cosmos/commit/2fbd5d8cb78ee7b0518c036b7db2bfe6f7e9cb86))


### Performance Improvements

* **react:** count NodeGrid's legend and group lines once per change ([eca2711](https://github.com/SckyzO/cosmos/commit/eca2711cf61712b4ee2d3e22a3fd650ff5e39fe7))

## [0.10.1](https://github.com/SckyzO/cosmos/compare/@sckyzo/cosmos-react@0.10.0...@sckyzo/cosmos-react@0.10.1) (2026-12-12)


### Bug Fixes

* **react:** keep a selected palette card's label on one line ([49eff68](https://github.com/SckyzO/cosmos/commit/49eff68331c7f85c7443f695c9e57ab447d4e8e8))

## [0.10.0](https://github.com/SckyzO/cosmos/compare/@sckyzo/cosmos-react@0.9.0...@sckyzo/cosmos-react@0.10.0) (2026-12-12)


### Features

* **react:** add a help per section and a sliders variant to Customizer ([cc65b77](https://github.com/SckyzO/cosmos/commit/cc65b77e842cfd3b5f730caee56bf29ead23afee))
* **react:** give Sidebar.Section a badge at the end of its label ([d6af38f](https://github.com/SckyzO/cosmos/commit/d6af38ff89f669a0b3e87ce7de5ec9e53bbb3a07))
* **react:** give Slider a help tooltip and a reference mark ([d6bed7a](https://github.com/SckyzO/cosmos/commit/d6bed7a67988c3b9a49fac4202d5252039fe82c2))

## [0.9.0](https://github.com/SckyzO/cosmos/compare/@sckyzo/cosmos-react@0.8.1...@sckyzo/cosmos-react@0.9.0) (2026-11-06)


### ⚠ BREAKING CHANGES

* **react:** Tag's removeLabel is gone; write labels={{ remove: (name) => … }}.
* **react:** MapView's unavailableMessage is gone; write labels={{ unavailable: … }}.
* **react:** LogViewer's emptyMessage is gone; write labels={{ noLines: … }}.
* **react:** NodeGrid's labels.counts and labels.statuses are gone; write labels={{ OK: …, WARN: …, CRIT: … }} on LabelsProvider's statusBadge for the words after the counts and its healthStatus for the status in full.
* **react:** Customizer's labels now holds more than the section headings: its keys for those are unchanged.
* **react:** SectionCard's emptyMessage is gone; write labels={{ empty: … }}.
* **react:** RecordPager's labels.previous and labels.next are functions of the noun, (noun) => string, and a labels.count, labels.back, labels.landmark or labels.noun keeps the meaning it had; write labels={{ previous: (noun) => `${noun} précédent` }}.
* **react:** SiteFooter.Bottom's linksLabel is gone; write labels={{ legalLinks: … }} on SiteFooter.
* **react:** UnsavedIndicator's label is gone; write labels={{ unsaved: … }}.
* **react:** Chatbot's launcherLabel is gone; write labels={{ launcher: … }}.
* **react:** CommentComposer's cancelLabel is gone; write labels={{ cancel: … }}.
* **react:** StackedList.Item's selectLabel is gone; write labels={{ select: … }}.
* **react:** Countdown's shortLabels is gone; write labels={{ shortDays, shortHours, shortMinutes, shortSeconds }}.
* **react:** DataTable's filterTabs.allLabel is gone; write labels={{ filterAll: … }}.
* **react:** SignInForm's signUpLabel, emailLabel, passwordLabel, rememberLabel, submitLabel and forgotLabel are gone; write labels={{ signUp, email, password, remember, submit, forgot }}. SignUpForm's signInLabel and submitLabel are gone; write labels={{ signIn, submit }}. ResetPasswordForm's signInLabel, submitLabel, resendLabel and resendLabels are gone; write labels={{ signIn, submit, resend, resent, ready, availableIn }}. NewPasswordForm's requestLabel, signInLabel, continueLabel and submitLabel are gone; write labels={{ request, signIn, continue, submit }}. SocialAuthButtons' dividerLabel and labelFor are gone; write labels={{ divider, continueWith }}. TwoStepVerificationForm's cancelLabel, submitLabel and resendLabel are gone; write labels={{ cancel, submit, resend }}.
* **react:** AvatarUploader's uploadLabel and removeLabel are gone; write labels={{ upload, change, remove }}. Combobox's emptyMessage is gone; write labels={{ empty }}, or labels={{ emptyCustom }} with allowCustomValue. DatePicker's presetsLabel is gone; write labels={{ presets }}. ErrorSummary's message is gone; write labels={{ message }}. FileInput's buttonLabel is gone; write labels={{ browse }}. FormFooter's cancelLabel and submitLabel are gone; write labels={{ cancel, submit }}. PasswordInput's showLabel and hideLabel are gone; write labels={{ show, hide }}. TagInput's countLabel and limitLabel are gone; write labels={{ count, limit }}.
* **react:** labels.count receives the two numbers as nodes, not numbers: (position: ReactNode, total: ReactNode) => ReactNode. A count that returned a template string with them must return a fragment.
* **react:** HealthBadge is gone; write <StatusBadge shape="rounded" appearance="outline" icon size="lg" />.
* **react:** ErrorState's retryLabel is gone; write labels={{ retry: 'Reload' }}.
* **react:** `featured` is gone; write `variant="tinted"`.

### Features

* **react:** add badge, footer and flush to SectionCard ([20016a1](https://github.com/SckyzO/cosmos/commit/20016a1e1516384de4745f63bd53bb26e8f9cc16))
* **react:** add collapsible, open and onOpenChange to SectionCard ([d02cc19](https://github.com/SckyzO/cosmos/commit/d02cc1962d6f6a9e910e007cc913bb297ea381ac))
* **react:** add iconPosition and iconShape to SectionCard ([f1b1b44](https://github.com/SckyzO/cosmos/commit/f1b1b44afd889c3d61c01156f17f5adbeaf35e7a))
* **react:** add intent, variant, halo and accent to SectionCard ([e243deb](https://github.com/SckyzO/cosmos/commit/e243deb4ab2268e29fa365f5320e7ee93d43d40a))
* **react:** add LabelsProvider for the text the components write ([af93bf3](https://github.com/SckyzO/cosmos/commit/af93bf3a2c519d26f72dd8229c9665ebd1b061f6)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** add LanguageMenu, a language picker for the top bar ([386f1d3](https://github.com/SckyzO/cosmos/commit/386f1d3f787f99c5351b124ce793c792476815bf))
* **react:** add size to SectionCard ([2d36288](https://github.com/SckyzO/cosmos/commit/2d36288acfea7df109fc55beb8c815680f78ac1a))
* **react:** add stale and staleLabel to SectionCard ([b61e3df](https://github.com/SckyzO/cosmos/commit/b61e3df157ca2699f7d1e90dde1afcc981a095f3))
* **react:** add titleRef to SectionCard ([5bdec0a](https://github.com/SckyzO/cosmos/commit/5bdec0a94fc772736fed3ba92d6b9acb89c16323))
* **react:** choose the ConfirmationModal confirm icon ([7756209](https://github.com/SckyzO/cosmos/commit/7756209426fb9be9ccee2af8ee1ca436905f5de8))
* **react:** fold a Breadcrumb trail that doesn't fit on a phone ([e628188](https://github.com/SckyzO/cosmos/commit/e628188f9147f1dfa93b42ea9ef295fb21dec0b5)), closes [#634](https://github.com/SckyzO/cosmos/issues/634)
* **react:** fold CommentComposer's flat text props into labels ([94f6016](https://github.com/SckyzO/cosmos/commit/94f6016b8e1094aa55afd8e4e5f91760ebffe829)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** fold DataTable's search and tab text props into labels ([27910c0](https://github.com/SckyzO/cosmos/commit/27910c08b7cca09b9faf2759133b13f6001d7376)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** fold ErrorState's retryLabel into labels ([79a3618](https://github.com/SckyzO/cosmos/commit/79a3618f5ca7a0fbc251078e3f9287981c6e7e0c))
* **react:** fold HealthBadge into StatusBadge ([a52587e](https://github.com/SckyzO/cosmos/commit/a52587ed4464949be465d54ea3b96f83595aa737))
* **react:** fold LogViewer's emptyMessage into labels ([270cefe](https://github.com/SckyzO/cosmos/commit/270cefe398672648e0cdaf51e5da6e5c0d0e1ba2)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** fold MapView's unavailableMessage into labels ([77719b6](https://github.com/SckyzO/cosmos/commit/77719b608ca2e150b939bc78ec433239f5864b00)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** fold SectionCard's emptyMessage into labels ([97fb535](https://github.com/SckyzO/cosmos/commit/97fb5351313f61aeac48a57b519521183e1d2f40)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** fold SiteFooter.Bottom's linksLabel into labels ([f447d27](https://github.com/SckyzO/cosmos/commit/f447d2760617781d8bbee24a636fa7e9373bda78)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** fold StackedList.Item's selectLabel into labels ([9f03981](https://github.com/SckyzO/cosmos/commit/9f03981033df28b6786b1f012209de63713e355f)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** fold the chat components' flat text props into labels ([0cf9514](https://github.com/SckyzO/cosmos/commit/0cf9514f4a510c2cd6142b2c6b716429c573406c)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** fold the data components' flat text props into labels ([6569b07](https://github.com/SckyzO/cosmos/commit/6569b07889566f51c8a0d1c3c7f5cedfa963d389)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** fold the last text props into labels ([db74c74](https://github.com/SckyzO/cosmos/commit/db74c74e08be57262001f48be2e0aedd358c8fca)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** fold the navigation flat text props into labels ([23a749d](https://github.com/SckyzO/cosmos/commit/23a749d3a9cb6cc01a1dbc282a97c574b32c5fc4)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** fold the settings flat text props into labels ([6e9425d](https://github.com/SckyzO/cosmos/commit/6e9425ddbcdb405163f1a937df7521f78b4bd885)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** fold the text props of the form components into labels ([5d4caf1](https://github.com/SckyzO/cosmos/commit/5d4caf153c9aed3eac0235b663ed30357c08b6d9)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** fold the text props of the pages components into labels ([16fd233](https://github.com/SckyzO/cosmos/commit/16fd233cf72b2a57696e0988427cf9024e357e7c)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** fold the ui flat text props into labels ([45e2c0b](https://github.com/SckyzO/cosmos/commit/45e2c0b62862761aeb86ca26ef3ed62bb1cd1c3a)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** give DatePicker the locale of its field and calendar ([6314cac](https://github.com/SckyzO/cosmos/commit/6314cacdf08d3a7bf59f82a41e956658b076f258)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** give KpiCard a variant, with a solid surface ([e9e2363](https://github.com/SckyzO/cosmos/commit/e9e2363381e755b2d23d1811658ebb7ed15dda09))
* **react:** give LabelsProvider the locale the components format with ([d5063a1](https://github.com/SckyzO/cosmos/commit/d5063a17f67ec09e7ebf3c480befb938a80d4a82)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** give StatusBadge a shape, an outline and an icon ([b7e27b5](https://github.com/SckyzO/cosmos/commit/b7e27b585c16d2cc512314bed1395b3c0d6085e7))
* **react:** let a StackedList row name its checkbox with selectLabel ([b365dd3](https://github.com/SckyzO/cosmos/commit/b365dd3a9c478b01387c00c9e6976b014091ea5b))
* **react:** let HealthMatrix draw its marks as squares with a sign ([949fe6d](https://github.com/SckyzO/cosmos/commit/949fe6db474efefcf82c9e1227271461a4691333))
* **react:** let the strength meter's separator be translated ([5a030ed](https://github.com/SckyzO/cosmos/commit/5a030ed19c8ae6a922f9d3bc6c562b10d99200e3)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** line a flush DataTable's tabs, toolbar and pager up with the card ([307f3ff](https://github.com/SckyzO/cosmos/commit/307f3ff1d2a4aae8312627fad704c578bcf5867f))
* **react:** move the rich text editor's labels onto the mechanism ([bc35cc7](https://github.com/SckyzO/cosmos/commit/bc35cc74619fb9bfda38c3169e5d752c3235ea00)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** read PermissionGrid's labels through LabelsProvider ([c808e7c](https://github.com/SckyzO/cosmos/commit/c808e7cbef6a81d92a6241c861c55332dfe66b42)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** ship a French dictionary of the components ([d4fcbf4](https://github.com/SckyzO/cosmos/commit/d4fcbf499363f4ae2860890570abe1a4757c5746)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** translate SectionCard through labels ([044e587](https://github.com/SckyzO/cosmos/commit/044e5876ae350eecf69f63908f0f65900488b8a0)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** translate the chat components through labels ([291d6b9](https://github.com/SckyzO/cosmos/commit/291d6b9a94054d3618ebc77d8708cd3915d0a671)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** translate the comment components through labels ([e3ea155](https://github.com/SckyzO/cosmos/commit/e3ea155cc8d7129bc1c7e45fd6a90b7d47a11229)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** translate the data components through labels ([a74da9a](https://github.com/SckyzO/cosmos/commit/a74da9a1f56f58d4fc7306a85c050380a8f2b195)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** translate the forms components through labels ([097befd](https://github.com/SckyzO/cosmos/commit/097befd915ec67b5b73256830f43cfa73600d3ba)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** translate the layout components through labels ([da2b316](https://github.com/SckyzO/cosmos/commit/da2b316563c398769a8bfb1e63c08a5cec4773bc)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** translate the list components through labels ([3f72e1f](https://github.com/SckyzO/cosmos/commit/3f72e1f6837d22e0bd2cacae430c57758c593f77)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** translate the log components through labels ([7ea136f](https://github.com/SckyzO/cosmos/commit/7ea136f07e8f73d9c8eb04d4d49c75e6f57565bc)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** translate the map components through labels ([3135d82](https://github.com/SckyzO/cosmos/commit/3135d826b50f6fa2b1b729651c8dce5e51f20513)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** translate the name of the calendar's navigation bar ([fb6acfb](https://github.com/SckyzO/cosmos/commit/fb6acfb76ec29fa6721b195dcab8bdced85d6aa7)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** translate the navigation components through labels ([515a5de](https://github.com/SckyzO/cosmos/commit/515a5def5732b9fe646bc19f3cf7c0602adcef23)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** translate the pages components through labels ([0ccaeb3](https://github.com/SckyzO/cosmos/commit/0ccaeb396937025e8fcf9e5cf2b6ff76af97be8a)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** translate the password strength meter and default rules ([f51dcfe](https://github.com/SckyzO/cosmos/commit/f51dcfe53e05b6fe12cb85f4ba9218d299484df0)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** translate the settings components through labels ([979be5c](https://github.com/SckyzO/cosmos/commit/979be5c3a1de49b1e2684ead0a11c4275e3b62f7)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** translate the status components through labels ([b36576e](https://github.com/SckyzO/cosmos/commit/b36576e861eb9ea71dd5fbec23ad3b378e161dcb)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** translate the table components through labels ([f13d333](https://github.com/SckyzO/cosmos/commit/f13d333c5c58f60e5a1b04b46551c3157c9df24e)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** translate the ui components through labels ([253ef59](https://github.com/SckyzO/cosmos/commit/253ef5941bba73d7087ef911b78725bc18fa1541)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** translate the uptime components through labels ([5f6bc02](https://github.com/SckyzO/cosmos/commit/5f6bc02f97675c15de07f1e7e466f1803b2d656b)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)


### Bug Fixes

* **react:** draw ProgressRing in ProgressBar's shades ([0388549](https://github.com/SckyzO/cosmos/commit/03885492ab84322514301c27a9c82168f34f8f12))
* **react:** fade the sideways edge of HealthMatrix, LogViewer and JobLog ([bd92b64](https://github.com/SckyzO/cosmos/commit/bd92b6412a7a2d1361b2496365339ac522abcd45))
* **react:** fill a solid warning card with the theme's warning orange ([fb1b82b](https://github.com/SckyzO/cosmos/commit/fb1b82b179d1bbf3df93976d79a47e758c9792f3))
* **react:** give AppearanceSettings one column per theme card ([6fe4e31](https://github.com/SckyzO/cosmos/commit/6fe4e317b001376e55f2fbe70468fafc4914d2ac))
* **react:** keep DataTable's empty views line readable in the dark ([0691faa](https://github.com/SckyzO/cosmos/commit/0691faa17aeef6ff3f7104bf923aeaf140b3ba4c)), closes [#502](https://github.com/SckyzO/cosmos/issues/502)
* **react:** line VerticalNavigation's section up with its items ([60a3b24](https://github.com/SckyzO/cosmos/commit/60a3b245327b1700740ce80371612ecf307d79cd))
* **react:** name a single folded Breadcrumb crumb "1 more page" ([c8bb127](https://github.com/SckyzO/cosmos/commit/c8bb127abea887d89f91d7b06e7fc1c9d9a948d8))
* **react:** set the RecordPager count apart in any language ([68f4a55](https://github.com/SckyzO/cosmos/commit/68f4a555e6609def4fea07e43726fabf23542a52))
* **react:** stop a Shell page from scrolling the document into empty space ([e657c2d](https://github.com/SckyzO/cosmos/commit/e657c2dc60518ca47acd7170074e9872d7cb07dc))


### Performance Improvements

* **react:** build one file per module so apps ship what they import ([19b7a48](https://github.com/SckyzO/cosmos/commit/19b7a48f001dfe7865e4f9c4711eddc0a21c9a65))

## [0.8.1](https://github.com/SckyzO/cosmos/compare/@sckyzo/cosmos-react@0.8.0...@sckyzo/cosmos-react@0.8.1) (2026-11-04)


### Bug Fixes

* **react:** align the StackedList timestamp at the end of the row ([a8eab92](https://github.com/SckyzO/cosmos/commit/a8eab92d54ef6b4d9ec095fc7d2104b8651e7dfc))
* **react:** call LineItemsEditor onChange once when an entry is picked ([4b392d8](https://github.com/SckyzO/cosmos/commit/4b392d840f7f90b56f216ee7f662056611ca3c90))
* **react:** call onRetry and onDismiss without the click event ([9529870](https://github.com/SckyzO/cosmos/commit/952987035ed990de2b3924dae9e7c11ce0dab058))
* **react:** call the card, row, tag and crumb props without the event ([abc3549](https://github.com/SckyzO/cosmos/commit/abc354976a7e56b1b0e8e4c28bef6e57d3a457a5))
* **react:** call the chat and comment props without the click event ([f93c65b](https://github.com/SckyzO/cosmos/commit/f93c65b6d466c6318a01c4fb2159e544cafa320a))
* **react:** call the dialog, palette and card props with no event ([7574210](https://github.com/SckyzO/cosmos/commit/75742102aeb5e73b7d08b3f56066431bf16bd7f7))
* **react:** call the form and action props without the click event ([37fec3f](https://github.com/SckyzO/cosmos/commit/37fec3fd8c3cfd3ea263eaf38a35bb6e9abcaa69))
* **react:** call the overlay close and action props without the event ([9adebad](https://github.com/SckyzO/cosmos/commit/9adebadb55072b09b18cab269aaa4747790b3a0d))
* **react:** call the picker, action and brand props without the event ([30d49ef](https://github.com/SckyzO/cosmos/commit/30d49efe3bf3153670af2e4200629229c95c0703))
* **react:** call the table, log, map and carousel props with no event ([21a62a1](https://github.com/SckyzO/cosmos/commit/21a62a1df6cb735b2cca2024685a0257b7dcfd37))
* **react:** draw a long notification count beside the bell ([049b1fc](https://github.com/SckyzO/cosmos/commit/049b1fc5a7236e3cbcdd29aefdc176b0d5b93159))
* **react:** draw the EventCalendar grid once for the pointer in a slot ([e1907ca](https://github.com/SckyzO/cosmos/commit/e1907cadc42569cbdcf087de52360ca0797eaf83))
* **react:** follow a new anchor while a floating panel stays open ([4af234a](https://github.com/SckyzO/cosmos/commit/4af234af4a7a42948b59c57fcf872ecbe5c0c336))
* **react:** give a hidden tooltip its side before it first opens ([d8d45ec](https://github.com/SckyzO/cosmos/commit/d8d45ec171a1b12a8a228568365ecf3625e936fc))
* **react:** give the LogViewer jump button a strip of its own ([a5a639d](https://github.com/SckyzO/cosmos/commit/a5a639da1ac3b296f7b9f9ffa497cd03990c3879))
* **react:** keep a numeric Table cell on one line ([c930151](https://github.com/SckyzO/cosmos/commit/c930151eb0ac15774b4b0ae8c6b551f999dfd6e0))
* **react:** keep StackedList row actions out of the tap until shown ([2106020](https://github.com/SckyzO/cosmos/commit/210602033d4bf919fd5a01814e9e90750130e1a9))
* **react:** keep the column through a PermissionGrid group row ([213efaf](https://github.com/SckyzO/cosmos/commit/213efaf64b837c51aa50954001a8ae4e62790aa6))
* **react:** keep the separator of HealthSummary at the end of a line ([06dca23](https://github.com/SckyzO/cosmos/commit/06dca2398c77849e0b8696a4152eaaa3dd15f1a1))
* **react:** keep the Topbar search from being squeezed by a long title ([99f39c8](https://github.com/SckyzO/cosmos/commit/99f39c80d86ad7fcac3d90b854fa96f5f15586e0))
* **react:** keep the UptimeStat certificate figure on one line ([7a479fa](https://github.com/SckyzO/cosmos/commit/7a479fa0ea69cb986202bc5e42f93d1a1d65a1b0))
* **react:** keep timed EventCalendar month chips readable on a tablet ([47022f7](https://github.com/SckyzO/cosmos/commit/47022f7848bf2cc3c7648a8de6618a0f32322d88))
* **react:** leave room between the error code and the title ([840c2e2](https://github.com/SckyzO/cosmos/commit/840c2e25e26fe1190b6edc7fae0a4420e724726a))
* **react:** leave the wrapping of numeric Table header cells alone ([ffd1875](https://github.com/SckyzO/cosmos/commit/ffd1875a165bc22a23e27bc34e0a47763eb6de0e))
* **react:** make PermissionGrid cell keys unambiguous ([8033862](https://github.com/SckyzO/cosmos/commit/8033862123ba4ac9daa1ee5cd099bec73a5c1df8))
* **react:** make the EventCalendar "+N" button a 24px target ([b7a69e8](https://github.com/SckyzO/cosmos/commit/b7a69e8e4bc56234303a57e0e43f42835595f803))
* **react:** make the EventCalendar hour grid a group with an all-day stop ([60e4de9](https://github.com/SckyzO/cosmos/commit/60e4de9a42b40f755a4834044b7190fa55069d2c))
* **react:** move focus to the new heading when an auth form switches view ([af61fcc](https://github.com/SckyzO/cosmos/commit/af61fcc1cf697e93a35d5391ab822b0b87097fbf))
* **react:** open the EventCalendar hours on events that arrive late ([7ffa70b](https://github.com/SckyzO/cosmos/commit/7ffa70bd4bbf8d2b7d49ec6df5c195aca566be59))
* **react:** read an icon-only SegmentedControl label once ([0bdb27d](https://github.com/SckyzO/cosmos/commit/0bdb27ddc8212d7c1be6f09d45cc128a17550cae))
* **react:** say an empty list in a status line, not an option ([37240b9](https://github.com/SckyzO/cosmos/commit/37240b97c077bd30e2a517311be069ad623ea78e))
* **react:** truncate Breadcrumb crumbs in a narrow box above sm ([42e56f4](https://github.com/SckyzO/cosmos/commit/42e56f4cc96ab1af7338785c1b533bf2a9e616e7))

## [0.8.0](https://github.com/SckyzO/cosmos/compare/@sckyzo/cosmos-react@0.7.0...@sckyzo/cosmos-react@0.8.0) (2026-11-03)


### ⚠ BREAKING CHANGES

* **react:** Backdrop's blur prop is replaced by variant ('dim' by default, no blur; 'blur' for an 8px blur under a light veil, 'blur-dark' under a dark one). The scrim of Modal, ConfirmationModal, HelpOverlay, Drawer, Customizer, Shell's drawer and CommandPalette is now Backdrop's dim: its colour changes (an 8px blur is gone from the Modal, the Drawer's grey is replaced by the theme's dim veil). Pass backdrop="blur-dark" for a blur.

### Features

* **react:** add a motion setting to applyAppearance and the settings panels ([be3872a](https://github.com/SckyzO/cosmos/commit/be3872adcd0bb56dea13357a4fbb873cd8502dd9))
* **react:** cross-fade the copy icon into a check in Clipboard ([970a34b](https://github.com/SckyzO/cosmos/commit/970a34ba89b3fdc5afde37a9a8da915b37948bd8))
* **react:** fade and scale the dialogs and floating panels in and out ([e21a4e0](https://github.com/SckyzO/cosmos/commit/e21a4e099b4479d2487d96f99d42d0a1177b74b4))
* **react:** fade content in when it replaces a skeleton ([10d8f69](https://github.com/SckyzO/cosmos/commit/10d8f69f45d689d119c8db85a6e64530c02d488d))
* **react:** fade the DataTable selection bar in and out ([b3157f4](https://github.com/SckyzO/cosmos/commit/b3157f47f93146c7e56752ea7a62878a50c38f76))
* **react:** fade the rows of a DataTable in after its placeholders ([f4edf4b](https://github.com/SckyzO/cosmos/commit/f4edf4b27ed5032d93ad469d8df02c403ddfc1d0))
* **react:** fade the sidebar labels during a collapse ([4288eb6](https://github.com/SckyzO/cosmos/commit/4288eb60281f313193bedcd4689348d55a7cef80))
* **react:** fill the Stepper connector, then show the check ([0fe0b8b](https://github.com/SckyzO/cosmos/commit/0fe0b8bc74ee61b565750c218a703bc4bc99bfb4))
* **react:** fold the Accordion content on the motion tokens ([f19ef18](https://github.com/SckyzO/cosmos/commit/f19ef18ad9a492374dcdd88be8817d13b4dee8dd))
* **react:** fold the AnnouncementBar away when it is dismissed ([032c158](https://github.com/SckyzO/cosmos/commit/032c158278d941a7f0b58f9dc720d536bc6f9539))
* **react:** fold the details of a chat tool call ([e193262](https://github.com/SckyzO/cosmos/commit/e193262d106d6a63d5d3f9adc8ef22122696d215))
* **react:** fold the health check outputs and groups ([65e5a07](https://github.com/SckyzO/cosmos/commit/65e5a07a8f2c186249950027b6ea418d72d481d1))
* **react:** fold the sidebar sub-menus and groups ([e9bc499](https://github.com/SckyzO/cosmos/commit/e9bc499faa81b094a16b2f774de3c8344c88b5f5))
* **react:** grow in the details of a log row and the body of a step ([4b29d17](https://github.com/SckyzO/cosmos/commit/4b29d17a5cae0e798699b42fb1b1cf1f19b59b11))
* **react:** grow the Checkbox and Radio marks in on the fast token ([876fbd9](https://github.com/SckyzO/cosmos/commit/876fbd9f736d4d8de24718afbac3e3a1a3e4a26d))
* **react:** lift the cards that can be clicked on hover and focus ([6a01456](https://github.com/SckyzO/cosmos/commit/6a01456da9b5ee1ca9eeb1d117fdea8d90440bb5))
* **react:** make Backdrop the one scrim, with a variant and a backdrop prop ([695564e](https://github.com/SckyzO/cosmos/commit/695564e1c6f7c977082d7543c0da8d7f32326571))
* **react:** move the Tooltip fade to the tokens and slide it from its trigger ([848e5b9](https://github.com/SckyzO/cosmos/commit/848e5b90cb9b11f4533001fa004f54690a16b89b))
* **react:** open and close the Chatbot panel like a dialog ([65bc8f8](https://github.com/SckyzO/cosmos/commit/65bc8f8afdadb34bd75c58e0de11826b630f1004))
* **react:** open the Lightbox like a dialog and cross-fade its pictures ([2f76978](https://github.com/SckyzO/cosmos/commit/2f7697836cfad5f4a600a6f4a44fab92f5fd7671))
* **react:** push a pressed Button down 1px ([1b17fb5](https://github.com/SckyzO/cosmos/commit/1b17fb5479273491358c37649e9ed6ae35f54120))
* **react:** rise the CookieBanner in and out through the exit transition ([94cfdef](https://github.com/SckyzO/cosmos/commit/94cfdef8b5c762323b45ea263153354abbe51547))
* **react:** share one exit between the panels that leave, on the Drawer first ([9ad727a](https://github.com/SckyzO/cosmos/commit/9ad727a51268e5a8a2ce7fcdd8f882135d1704ca))
* **react:** slide the active marker of VerticalNavigation and StickyScrollNav ([1cf5a01](https://github.com/SckyzO/cosmos/commit/1cf5a0135b24f377793bcf3c69ead32a3e01c379))
* **react:** slide the Calendar month on the theme tokens ([5fe9f18](https://github.com/SckyzO/cosmos/commit/5fe9f182de08f36e7218cfca26fe74ca20e0cb80))
* **react:** slide the SplitView detail in and out on a narrow screen ([dc0cfaa](https://github.com/SckyzO/cosmos/commit/dc0cfaa73ef9e26e116b6fb176d51d8f7046e45d))
* **react:** slide the Tabs and SegmentedControl marker to the active option ([4d14cb7](https://github.com/SckyzO/cosmos/commit/4d14cb78d4a4737ad33a8741c50956e27cbd700c))
* **react:** turn the ThemeToggle icons a quarter between themes ([9d7682c](https://github.com/SckyzO/cosmos/commit/9d7682c86e80b1284b1423796418a3328784a3bd))
* **react:** unfold the detail row of an expanded DataTable row ([9934ffc](https://github.com/SckyzO/cosmos/commit/9934ffcc896c2dd77f50475e42c1327acd32f18f))
* **react:** unfold the message under a field instead of pushing the form ([f3b4321](https://github.com/SckyzO/cosmos/commit/f3b4321c06fa2bbb93799f9f5f4918e8f99fdd7f))
* **react:** wait before dimming a DataTable that reloads with rows ([4690b88](https://github.com/SckyzO/cosmos/commit/4690b886eec14b8ddd1f41cbeac892cfcdaa8e45))


### Bug Fixes

* **react:** stop the decorative loops under reduced motion ([1e0ef1b](https://github.com/SckyzO/cosmos/commit/1e0ef1bb0e2f0035fab0694cc2fad911bfa59130))

## [0.7.0](https://github.com/SckyzO/cosmos/compare/@sckyzo/cosmos-react@0.6.0...@sckyzo/cosmos-react@0.7.0) (2026-11-03)


### ⚠ BREAKING CHANGES

* **react:** ThemeToggleTri, ThemeMode and ThemeModeChoice are removed (use ThemeToggle with CosmosTheme and CosmosThemeChoice). The isDark, lightLabel and darkLabel props of ThemeToggle become theme (a CosmosThemeChoice), onChange(next theme), themes and labels; the system prop of ThemeToggleTri becomes 'system' in themes. The default accessible names are now "Switch to dark theme" and so on.

### Features

* **react:** add 2xl and 3xl sizes to Button ([25d0aea](https://github.com/SckyzO/cosmos/commit/25d0aea1a2c23d8d589e0dfb96d4597f26674aea))
* **react:** add 2xl and 3xl sizes to Spinner ([4ed9726](https://github.com/SckyzO/cosmos/commit/4ed9726fc47740e8d96f2837b636b8b7cc6198df))
* **react:** add as and size props to SectionLabel ([fc93ff8](https://github.com/SckyzO/cosmos/commit/fc93ff810c4d2cc7ba0453a2ec8713edc69cc4b7))
* **react:** add ignoreAccents to Highlight ([7dc7635](https://github.com/SckyzO/cosmos/commit/7dc7635527536dc37b28bf5611f50c963fcf5c0d))
* **react:** add NodeGrid, a per-group grid of node marks ([62bc5e0](https://github.com/SckyzO/cosmos/commit/62bc5e0b7d50831605bfa7cf857756ece9a38db0))
* **react:** add presets, stacked and badge variants to DateTime ([b495d7c](https://github.com/SckyzO/cosmos/commit/b495d7c45e0506dd77e88051ed37606c8e5a8ad6))
* **react:** add size lg, intent, labelPosition and name to Toggle ([db55501](https://github.com/SckyzO/cosmos/commit/db55501c6537c5df2621ed8c522bb03a8295757d))
* **react:** add size to HealthDot ([3dde92a](https://github.com/SckyzO/cosmos/commit/3dde92a3e364826629561304107e44c6fc6c15ae))
* **react:** add size, card, display and urgency to Countdown ([0aecf51](https://github.com/SckyzO/cosmos/commit/0aecf51665bae01e601126cd293b58c82e415a04))
* **react:** add subMenuGuides to Sidebar to hide the sub-menu lines ([f550b94](https://github.com/SckyzO/cosmos/commit/f550b94104ab3ccc8a05bc0c8ba70ab98daad52c))
* **react:** add xs, lg, xl, 2xl and 3xl sizes to Tag ([f33a754](https://github.com/SckyzO/cosmos/commit/f33a754e06005ed21f12a9a59df3111ec153e105))
* **react:** add xs, xl, 2xl and 3xl sizes to IconBox ([9841832](https://github.com/SckyzO/cosmos/commit/98418320cb471c8eaed9f6c27711fe9d0632fe91))
* **react:** animate the PasswordStrengthMeter fills ([1c593dc](https://github.com/SckyzO/cosmos/commit/1c593dcf5597a428d59c125b5b5546d7daf76c26))
* **react:** build the LogLevelBadge surface tone on Badge ([54a95f4](https://github.com/SckyzO/cosmos/commit/54a95f45a66574e372a7c8a0288c1d5bc6b7866d))
* **react:** give the open Select list the listbox look where it can ([2aea74e](https://github.com/SckyzO/cosmos/commit/2aea74ecad9a07f0ab38f8cec2bd7f0dea816462))
* **react:** mark the section being read in StickyScrollNav ([11c3186](https://github.com/SckyzO/cosmos/commit/11c31862da477b8f573758c1e4d951a45e9d5db5))
* **react:** merge ThemeToggleTri into ThemeToggle ([83df924](https://github.com/SckyzO/cosmos/commit/83df92468385c088d82932a177269118f4a65d89))
* **react:** show the tag count of a TagInput with maxTags ([f79a0ef](https://github.com/SckyzO/cosmos/commit/f79a0ef487541c4312d853a25f5ab37748037e61))


### Bug Fixes

* **react:** align TagInput and MultiSelect label and helper on Input ([66f647e](https://github.com/SckyzO/cosmos/commit/66f647e2dcf1fe7f19ce24803586e7b43b5f8bf0))
* **react:** center Checkbox and Radio boxes on the label's first line ([1e1361b](https://github.com/SckyzO/cosmos/commit/1e1361ba20e962ccc0a6e5267034875715d2a68c))
* **react:** draw the CommentThread line from avatar to last reply ([240191e](https://github.com/SckyzO/cosmos/commit/240191e09c374e61138d1db3f037d94747664747))
* **react:** give TagInput and MultiSelect tags a surface of their own ([4a39306](https://github.com/SckyzO/cosmos/commit/4a393068a955555fdc8f576045f4d7eb17c3de3b))
* **react:** keep ordered list numbers off their text ([fe31a73](https://github.com/SckyzO/cosmos/commit/fe31a7319dad03e9327cb65135b71ecf20acc2c5))
* **react:** keep two Timeline markers 24px apart ([39313dd](https://github.com/SckyzO/cosmos/commit/39313dd61e8ca80edb3b500b7b354dde1525603d))
* **react:** let NumberInput's input take the width of a wider field ([a057018](https://github.com/SckyzO/cosmos/commit/a05701860df659fa5c14cd5953b81887ce1ddcb1))
* **react:** make DatePicker fullWidth fill the parent in single mode ([b5514fb](https://github.com/SckyzO/cosmos/commit/b5514fb329b0df7a73fd46f42b6db59b18f12973))
* **react:** pause the log follow when a row or a step opens ([21bcce7](https://github.com/SckyzO/cosmos/commit/21bcce738f5d4e6e9a39a70cbb9d28793d961bd7))
* **react:** put the NotificationRow actions on the badge line ([d7328bf](https://github.com/SckyzO/cosmos/commit/d7328bfcc5649ef446ed718aacd8170903d5d0bb))
* **react:** show StackedList delete actions muted until hovered ([d194fbe](https://github.com/SckyzO/cosmos/commit/d194fbefd88b9c173f84ca595b7fa19a852bbf63))
* **react:** space the ColorInput swatch as the field pads ([4ea64c4](https://github.com/SckyzO/cosmos/commit/4ea64c43eea22e26a6cd2571812f4d9242a0fd05))
* **react:** spread SiteFooter.Bottom over the line when it is alone ([98ba25d](https://github.com/SckyzO/cosmos/commit/98ba25dc01831ed86c430018ddf23bde0d8c62d8))
* **react:** widen the gap between a Divider line and its label ([b6ffc36](https://github.com/SckyzO/cosmos/commit/b6ffc36e2f6c41f5d1c08b5584b8ca68c4c99680))

## [0.6.0](https://github.com/SckyzO/cosmos/compare/@sckyzo/cosmos-react@0.5.0...@sckyzo/cosmos-react@0.6.0) (2026-11-02)


### ⚠ BREAKING CHANGES

* **react:** EventCalendar's `month`, `defaultMonth` and `onMonthChange` props are renamed `date`, `defaultDate` and `onDateChange`, with the same behavior. There is no alias.
* **react:** StackedList.Item onClick moves from the <li> to the title, which becomes a <button> (with href, onClick runs on the link). The title stretches over the row, so a click anywhere on the row still reaches onClick, except on the controls drawn above it (the checkbox, the star, the actions and what trailing holds). Move a handler that must see those clicks to a wrapper of your own.

### Features

* **react:** add a badge slot to UserMenu.Header ([ef183bb](https://github.com/SckyzO/cosmos/commit/ef183bba11b554debd1809bb27aa4a11b35ac8f1)), closes [#561](https://github.com/SckyzO/cosmos/issues/561)
* **react:** add a prefix to NumberInput ([5dad310](https://github.com/SckyzO/cosmos/commit/5dad310de45f2597d5ff43a903c33480a946e909))
* **react:** add a size to AuthLayout ([f0c945b](https://github.com/SckyzO/cosmos/commit/f0c945be16fb8ed0cca85473edfa675b1eca56a0)), closes [#555](https://github.com/SckyzO/cosmos/issues/555)
* **react:** add allowCustomValue and onSelect to Combobox ([92ad5c0](https://github.com/SckyzO/cosmos/commit/92ad5c0e02c5f307c05f226720412e0035bba26c))
* **react:** add an action slot and states to SectionCard ([68986ee](https://github.com/SckyzO/cosmos/commit/68986ee85c572523d11f793f84b6f0ffc956aafd))
* **react:** add an error state to NumberInput ([21b9e77](https://github.com/SckyzO/cosmos/commit/21b9e7788f529429caa8fd55ee028fea3b451e6e))
* **react:** add backup codes and a resend wait to TwoStepVerificationForm ([83031c2](https://github.com/SckyzO/cosmos/commit/83031c2520a7a4b8293b8f8ba2fa6db8d1a23bea)), closes [#555](https://github.com/SckyzO/cosmos/issues/555)
* **react:** add card number, expiry and security code fields ([6659cae](https://github.com/SckyzO/cosmos/commit/6659caef07ea0175812eb765057154c1a70932ab)), closes [#576](https://github.com/SckyzO/cosmos/issues/576)
* **react:** add chartPosition and featured to KpiCard ([6df386e](https://github.com/SckyzO/cosmos/commit/6df386eb3a6ff08c29e8ba189d581fb48f5a4e44)), closes [#561](https://github.com/SckyzO/cosmos/issues/561)
* **react:** add controls="none" to NumberInput ([360027b](https://github.com/SckyzO/cosmos/commit/360027b90b5279cce82af9f74fa8b570b59503af))
* **react:** add ErrorSummary ([dd3e539](https://github.com/SckyzO/cosmos/commit/dd3e539aa0e07012389a4e3509bb21f6fcc15702)), closes [#561](https://github.com/SckyzO/cosmos/issues/561)
* **react:** add Highlight ([a4b56d6](https://github.com/SckyzO/cosmos/commit/a4b56d6ca082360fa1003e6057627ace36fdfbac)), closes [#561](https://github.com/SckyzO/cosmos/issues/561)
* **react:** add icon-only segments to SegmentedControl ([bb89882](https://github.com/SckyzO/cosmos/commit/bb898826b1a1c3c80fe066a9722438eef13cbd80)), closes [#561](https://github.com/SckyzO/cosmos/issues/561)
* **react:** add Lightbox ([edc4de4](https://github.com/SckyzO/cosmos/commit/edc4de44193e9b6545a7106d8589dfffa41ca7ea))
* **react:** add LineItemsEditor ([70a0330](https://github.com/SckyzO/cosmos/commit/70a0330e959ce8525e8b8c6d0fcabbe8e182b242))
* **react:** add more formats to the RichTextEditor toolbar ([47ab6ce](https://github.com/SckyzO/cosmos/commit/47ab6ce4778af220343289ef5daf51c5dd8444bb))
* **react:** add NewPasswordForm ([f9178fb](https://github.com/SckyzO/cosmos/commit/f9178fbf49cba89882a77b5dea1ed3458c6ca96a)), closes [#555](https://github.com/SckyzO/cosmos/issues/555)
* **react:** add NotificationRow with icon and actions ([e81d998](https://github.com/SckyzO/cosmos/commit/e81d998077df22d6aad5bf4d0d088541db3b5c17))
* **react:** add PasswordStrengthMeter ([0386d9f](https://github.com/SckyzO/cosmos/commit/0386d9fd6f739e537f51672bfff0458117fe1f08)), closes [#555](https://github.com/SckyzO/cosmos/issues/555)
* **react:** add PermissionGrid ([e43901e](https://github.com/SckyzO/cosmos/commit/e43901ee92d2b6d69a79bd52069b82e06f49b209)), closes [#556](https://github.com/SckyzO/cosmos/issues/556)
* **react:** add PlanCard ([6fe6386](https://github.com/SckyzO/cosmos/commit/6fe6386157b697555879abe0914d290a63220049))
* **react:** add presets to DatePicker in range mode ([4b1d88d](https://github.com/SckyzO/cosmos/commit/4b1d88d96408982aacf9bca406f894dfae65d894)), closes [#561](https://github.com/SckyzO/cosmos/issues/561)
* **react:** add resendCooldown to ResetPasswordForm ([c82ae39](https://github.com/SckyzO/cosmos/commit/c82ae394ac12b23a7cc9c543c460f4ce28ba53db)), closes [#555](https://github.com/SckyzO/cosmos/issues/555)
* **react:** add rules and strength to SignUpForm ([7dfbb29](https://github.com/SckyzO/cosmos/commit/7dfbb29c4d9bd3cac120ed5c47f9500c53d41363)), closes [#555](https://github.com/SckyzO/cosmos/issues/555)
* **react:** add selection, unread and star to StackedList rows ([d8e1bcd](https://github.com/SckyzO/cosmos/commit/d8e1bcdec0b7dfa468774ecb28ad1850e677eb99))
* **react:** add SiteFooter for public pages ([1c231f7](https://github.com/SckyzO/cosmos/commit/1c231f7c352706fd735f7da6a8ec7937759c36f0)), closes [#575](https://github.com/SckyzO/cosmos/issues/575)
* **react:** add the qr entry with QrCode ([83bbc73](https://github.com/SckyzO/cosmos/commit/83bbc732db4b1809a8dc779b9679e3dd08d19d90)), closes [#563](https://github.com/SckyzO/cosmos/issues/563)
* **react:** add Totals, Amount and formatMoney ([0cb24e9](https://github.com/SckyzO/cosmos/commit/0cb24e9afcc2c84903d8622cf27830d29f6ef325))
* **react:** add week and day views to EventCalendar ([b9ad01d](https://github.com/SckyzO/cosmos/commit/b9ad01d3bcc10447c59ddc1354fcdc929373eb83))
* **react:** fit the EventCalendar week to a phone ([3eb99a6](https://github.com/SckyzO/cosmos/commit/3eb99a65b0c75ae59f3a233a6afd15c7895948d1))
* **react:** let a conversation bring its own avatar ([45e0dd2](https://github.com/SckyzO/cosmos/commit/45e0dd2b9f114838cad748b8a55e3b996f08ba05)), closes [#561](https://github.com/SckyzO/cosmos/issues/561)
* **react:** let Combobox take an aria-label ([d2c34c6](https://github.com/SckyzO/cosmos/commit/d2c34c64885a25eeee45073a0978ffa09e956d75))
* **react:** rename EventCalendar month props to date ([6ba3913](https://github.com/SckyzO/cosmos/commit/6ba3913b58b063a8c481c3ff79a50cb27a860071))
* **react:** show the time on EventCalendar events ([04047ce](https://github.com/SckyzO/cosmos/commit/04047cebedea203bcb5bcbbd83a66a0c5d62f63a))
* **react:** size the SectionCard description at 14px, add errorDescription ([b096d4c](https://github.com/SckyzO/cosmos/commit/b096d4ca7979173d6cdcd42cb5d1311fbe0c87de))


### Bug Fixes

* **react:** announce the password mismatch of NewPasswordForm ([864574e](https://github.com/SckyzO/cosmos/commit/864574e71c7441a70a58b34c66c90dc7b633f8c2))
* **react:** drop images pasted into the RichTextEditor ([aadbdea](https://github.com/SckyzO/cosmos/commit/aadbdeaece79950d6e43dcc4e39da700feee55a4))
* **react:** finish a date range on the second click ([b1c2e00](https://github.com/SckyzO/cosmos/commit/b1c2e003b582ff9e0902dd1f8d3b9c5638ec5de6))
* **react:** focus the backup field after a switch, not on mount ([cec3c26](https://github.com/SckyzO/cosmos/commit/cec3c26c87e4501fbe3d1b070ba392a199e4adba)), closes [#555](https://github.com/SckyzO/cosmos/issues/555)
* **react:** focus the remove button after removing a line ([fe0050a](https://github.com/SckyzO/cosmos/commit/fe0050aca50e09f2d321493cf28739ca2dc06812))
* **react:** keep hidden controls out of the dialog focus trap ([9257a6a](https://github.com/SckyzO/cosmos/commit/9257a6ab14cc71e5f2346af976bac91c0d52c80a))
* **react:** let a page name the group of date range presets ([7abce9f](https://github.com/SckyzO/cosmos/commit/7abce9fe04cc4aeab6e0923113ff1a99c3bd01c0))
* **react:** let ErrorSummary be translated and keep duplicate fields ([573de5b](https://github.com/SckyzO/cosmos/commit/573de5bab48c67df6b89f7823048e702f8f150cb))
* **react:** merge a caller's aria-describedby into Input's own ([7321b04](https://github.com/SckyzO/cosmos/commit/7321b04c4b5acd7dee7d4a0897aad3f09ef84df1)), closes [#555](https://github.com/SckyzO/cosmos/issues/555)
* **react:** post nothing from a disabled RichTextEditor ([f8e020e](https://github.com/SckyzO/cosmos/commit/f8e020ec42f3b9d4b5df9f9b5e7c47cb9db8961e))
* **react:** say if each password rule is met for a screen reader ([a61f5b0](https://github.com/SckyzO/cosmos/commit/a61f5b0b81c44f5bdf471ae24319b4c9cdfa86a2)), closes [#555](https://github.com/SckyzO/cosmos/issues/555)
* **react:** show the EventCalendar slot cursor for keyboard focus only ([1f2e54f](https://github.com/SckyzO/cosmos/commit/1f2e54f8547eb0e6789f65210eca780e20bc7832))
* **react:** skip absent links in a SiteFooter column ([84ca841](https://github.com/SckyzO/cosmos/commit/84ca841d66bf574abc734e839a2e8d57c7652739))
* **react:** start range presets at the beginning of the day ([78c990b](https://github.com/SckyzO/cosmos/commit/78c990b073e7a910c94362bdd1f2cb00f08f7f81))
* **react:** wait for focus to leave the whole confirm field ([b65d351](https://github.com/SckyzO/cosmos/commit/b65d351fe7bcdd2ac5f21fbe7c5d1bb1ee3d9ff2))

## [0.5.0](https://github.com/SckyzO/cosmos/compare/@sckyzo/cosmos-react@0.4.1...@sckyzo/cosmos-react@0.5.0) (2026-11-01)


### Features

* **react:** add a floating Shell and a Sidebar edge toggle ([4e5c334](https://github.com/SckyzO/cosmos/commit/4e5c33446ecce015d03e972fcafe20b33a95c278))
* **react:** export the SidebarGutter type ([6144bca](https://github.com/SckyzO/cosmos/commit/6144bca63b97dc75bba0888ea4f693fd1b919a19))
* **react:** group Sidebar rows and add a tight gutter ([96c686c](https://github.com/SckyzO/cosmos/commit/96c686c8a9ea459db3657a2fd8d63f46bc6e68b4))


### Bug Fixes

* **react:** make the collapsed Sidebar's rows square ([08c1392](https://github.com/SckyzO/cosmos/commit/08c139273b48cbfc6e6d3a92c35bfdf1b1065bdf))
* **react:** mark only titled blocks after another in the rail ([f1d4e44](https://github.com/SckyzO/cosmos/commit/f1d4e44cdccdd4e10945db72844798af4561b768))

## [0.4.1](https://github.com/SckyzO/cosmos/compare/@sckyzo/cosmos-react@0.4.0...@sckyzo/cosmos-react@0.4.1) (2026-10-31)


### Bug Fixes

* **react:** back each avatar of a group with the surface ([648179b](https://github.com/SckyzO/cosmos/commit/648179b0793542ccb75312f5c5d52251f0a36d7f))
* **react:** break a KPI figure and label inside a narrow card ([7c4c5b2](https://github.com/SckyzO/cosmos/commit/7c4c5b2326d9daac7fae81774534c2eb53587616))
* **react:** break a long DescriptionList value inside its row ([d42e97a](https://github.com/SckyzO/cosmos/commit/d42e97a62367efb5e9e89e860b43267578d6622d))
* **react:** keep a button's label on one line and its icon whole ([c1b1f04](https://github.com/SckyzO/cosmos/commit/c1b1f0446e32f3d283ba69d0c37931a219864c33))
* **react:** keep DataTable columns at a minimum width ([1a7875d](https://github.com/SckyzO/cosmos/commit/1a7875d28b5156a51c995b5871053a4cb6cc76b1))
* **react:** keep each bulk action label on one line ([ef5c63a](https://github.com/SckyzO/cosmos/commit/ef5c63a79a30053e826d1965e0dcb1161349548b))
* **react:** keep MiniCalendar days wide enough to tap ([1a2f78a](https://github.com/SckyzO/cosmos/commit/1a2f78a943839b30199d2194328c8af05ec439c6))
* **react:** keep the notification ping inside the bell ([8470c6f](https://github.com/SckyzO/cosmos/commit/8470c6f666bb92ab6a819da29885b3a73bf81d7d))
* **react:** keep the social sign-in icons whole in a grid ([71493ed](https://github.com/SckyzO/cosmos/commit/71493edef7408f3d402b254135b376073e33d4c5))
* **react:** lay HealthCheckList rows out from the list's own width ([8cbb142](https://github.com/SckyzO/cosmos/commit/8cbb142f11a372250f478b94ce32825a34d0e01d))
* **react:** let a date range wrap in a narrow box ([bb50e01](https://github.com/SckyzO/cosmos/commit/bb50e017eb4d4f0a8149201f3c5c51152011b50c))
* **react:** let a long ProfileHeader name break in a narrow card ([81a49ec](https://github.com/SckyzO/cosmos/commit/81a49ec412e57897c39ce81e74300320952279c4))
* **react:** match column widths in linear time ([e6b9f26](https://github.com/SckyzO/cosmos/commit/e6b9f26625eaaff6867a59a4f175630aa6b0ce22))
* **react:** narrow the cells of a long code to fit a phone ([0fdb122](https://github.com/SckyzO/cosmos/commit/0fdb12200c3e1853ecbdfc8669da7185e0239a83))
* **react:** offer "Try again" on a save button whose save failed ([eb2bcfb](https://github.com/SckyzO/cosmos/commit/eb2bcfb771adf42371def2c4d1277ae2bf6ceac1))
* **react:** put a StackedList badge under the title in a narrow row ([68fa710](https://github.com/SckyzO/cosmos/commit/68fa7104121c196571f7c0892bca83e2bc981fe9))
* **react:** put the bulk actions under the count when they don't fit ([538b641](https://github.com/SckyzO/cosmos/commit/538b64178f83135354f484cf5457aa1b20368184))

## [0.4.0](https://github.com/SckyzO/cosmos/compare/@sckyzo/cosmos-react@0.3.0...@sckyzo/cosmos-react@0.4.0) (2026-10-30)


### ⚠ BREAKING CHANGES

* **react:** rename the values you pass. TableHeaderCell and TableCell align, ColumnDef align and ColumnHeader align: 'left' -> 'start', 'right' -> 'end'. RowActionsMenu align: 'left' -> 'start', 'right' -> 'end' (default now 'end').
* **react:** rename the values you pass. FormFooter align: 'right' -> 'end' (default now 'end'). Divider and Divider.Icon align: 'left' -> 'start', 'right' -> 'end'. Blockquote align and Figure align: 'left' -> 'start', 'right' -> 'end' (default now 'start'). MediaObject mediaPosition: 'left' -> 'start', 'right' -> 'end', and the data-media-position attribute follows. Navbar.Menu align: 'left' -> 'start', 'right' -> 'end' (default now 'start').
* **react:** Drawer side="left" is now side="start" and side="right" is side="end". Dropdown, UserMenu, NotificationsPanel and Menu align="left" is now align="start" and align="right" is align="end". Tooltip and Popover.Content position="left" is now position="start" and position="right" is position="end".
* **react:** rename the props. Input rightSlot -> endSlot. Topbar leftActions -> startActions, rightActions -> endActions.
* **react:** rename the values you pass. Button and Badge iconPosition: 'left' -> 'start', 'right' -> 'end'. Ribbon position: 'top-left' -> 'top-start', 'top-right' -> 'top-end', 'bottom-left' -> 'bottom-start', 'bottom-right' -> 'bottom-end'. BackToTopFab position: 'bottom-left' -> 'bottom-start', 'bottom-right' -> 'bottom-end'.

### Features

* **react:** add a corner radius section to the Customizer ([b228b2c](https://github.com/SckyzO/cosmos/commit/b228b2cb681bf29cbda9ebe1bd7b3474ddd11e4a))
* **react:** add an internal direction helper ([90877c0](https://github.com/SckyzO/cosmos/commit/90877c034acf508f4d7aaf7fe76af4396c1d4fd2))
* **react:** add CommandPaletteTrigger for the command palette ([c074041](https://github.com/SckyzO/cosmos/commit/c07404184451a17347953b366686658aa9b8e340))
* **react:** add Customizer panel and direction to applyAppearance ([bb28a36](https://github.com/SckyzO/cosmos/commit/bb28a36d7570d33fef20d1dd1b46b09ffd930b35))
* **react:** add density to appearance settings and a compact DataTable ([000d1c2](https://github.com/SckyzO/cosmos/commit/000d1c211c4a4bfffd22e1b119558d0e0cb57235))
* **react:** add ErrorState's action slot and retryLabel ([dae3d7a](https://github.com/SckyzO/cosmos/commit/dae3d7ab9dd593f95c7ba2b48a4f1771c236e17e))
* **react:** add HeartbeatBar ([f9c5cec](https://github.com/SckyzO/cosmos/commit/f9c5cecf673e694d9d300d2b663bec669ae6d4fe)), closes [#462](https://github.com/SckyzO/cosmos/issues/462)
* **react:** add isSafeLinkUrl for links a user writes ([aec23db](https://github.com/SckyzO/cosmos/commit/aec23db7f5c3cba0cf927e6161e3103b0a67bdb5))
* **react:** add JobLog for the output of a CI job ([236bd8d](https://github.com/SckyzO/cosmos/commit/236bd8da5a95aa52d2605e3c6e1f353e9f54703d)), closes [#477](https://github.com/SckyzO/cosmos/issues/477)
* **react:** add KpiCard's exactValue with a tooltip ([265ce53](https://github.com/SckyzO/cosmos/commit/265ce53a800e852b2c3d6f417c9101d002444b70))
* **react:** add modes to CommentComposer ([99cecb8](https://github.com/SckyzO/cosmos/commit/99cecb8451e1e62b4322676a624633251f24a8c8))
* **react:** add MonitorRow ([b5c5c66](https://github.com/SckyzO/cosmos/commit/b5c5c6666ceafd9776395588ad81ef00f0914f86)), closes [#462](https://github.com/SckyzO/cosmos/issues/462)
* **react:** add Navbar.Menu and a More menu for items that overflow ([b3c8f78](https://github.com/SckyzO/cosmos/commit/b3c8f784566732966d17f100ec5f76cf9fc8037d))
* **react:** add rowHeader and attentionStrip to HealthMatrix ([dfa04da](https://github.com/SckyzO/cosmos/commit/dfa04da24098ad4eb6d16f9d425e178b8596a74a))
* **react:** add Shell container boxed, a centred 1440px column ([cdf3ed1](https://github.com/SckyzO/cosmos/commit/cdf3ed18defa056cde33f7de5795b252ba94af29))
* **react:** add Sidebar variant compact, an 88px rail with labels ([5129bc8](https://github.com/SckyzO/cosmos/commit/5129bc83a178b7163faf18a7dfad175c3ad33d85))
* **react:** add stale to HealthSummary, HealthMatrix and MonitorRow ([bf9536b](https://github.com/SckyzO/cosmos/commit/bf9536b7d25a07972245f2c7e5980a147a09f09e))
* **react:** add the editor entry with RichTextEditor ([cdc6464](https://github.com/SckyzO/cosmos/commit/cdc646471d3174f1cdeb532336f984f164b9bb42))
* **react:** add the map entry with MapView on MapLibre ([7b250e0](https://github.com/SckyzO/cosmos/commit/7b250e065518471158c1f561049c5812f97a3167))
* **react:** add UptimeBars ([20bd233](https://github.com/SckyzO/cosmos/commit/20bd233c21236b780be8edec74df12a3e8fd2806)), closes [#462](https://github.com/SckyzO/cosmos/issues/462)
* **react:** add UptimeStat ([085dc18](https://github.com/SckyzO/cosmos/commit/085dc1815158e70e5a430f6cc9c0437911d38abb)), closes [#462](https://github.com/SckyzO/cosmos/issues/462)
* **react:** align floating panels to the reading direction ([d5d4e8c](https://github.com/SckyzO/cosmos/commit/d5d4e8c6ffec73c65269cb7298505cbc941d72c8))
* **react:** DataTable selection toolbar, phone filters, empty action ([b01b38a](https://github.com/SckyzO/cosmos/commit/b01b38abef8b5bf3a9a14c33aebb2dcefc8b2e6e))
* **react:** fold StickyScrollNav into a jump menu below sm ([95857a3](https://github.com/SckyzO/cosmos/commit/95857a349464b4b509117933b67894ecdf1e9fb9))
* **react:** follow page density in cards and audit diff rows ([b6128f8](https://github.com/SckyzO/cosmos/commit/b6128f88e3dbc66692923fa0697bbc23a9d2f3eb)), closes [#486](https://github.com/SckyzO/cosmos/issues/486)
* **react:** follow page density in health and uptime rows ([60084f4](https://github.com/SckyzO/cosmos/commit/60084f450aa429a93d803709cc8e98b2391e195f)), closes [#486](https://github.com/SckyzO/cosmos/issues/486)
* **react:** follow page density in the editor toolbar and link field ([c527889](https://github.com/SckyzO/cosmos/commit/c527889f07fafd6609db8d0f15d31ab75537a525)), closes [#486](https://github.com/SckyzO/cosmos/issues/486)
* **react:** follow page density in the log toolbar and viewer ([876b5d3](https://github.com/SckyzO/cosmos/commit/876b5d3e5629f39d2b05115a642b9109ef3bcbd1)), closes [#486](https://github.com/SckyzO/cosmos/issues/486)
* **react:** follow page density in the map zoom and marker list ([3e04438](https://github.com/SckyzO/cosmos/commit/3e044380aa291504f5721b5a16807d9ce18e4078)), closes [#486](https://github.com/SckyzO/cosmos/issues/486)
* **react:** follow the page density in auth buttons ([da86950](https://github.com/SckyzO/cosmos/commit/da86950007e0ab00debe1b6b15af991c6e5c8a20))
* **react:** follow the page density in buttons and their kin ([5261b0c](https://github.com/SckyzO/cosmos/commit/5261b0cccefe0c0a9af50fe71b6ec615d3e914d8))
* **react:** follow the page density in chat ([6e90831](https://github.com/SckyzO/cosmos/commit/6e908311878d10f992fe616819b8644bbacd8dc8))
* **react:** follow the page density in data components ([b2096b9](https://github.com/SckyzO/cosmos/commit/b2096b920fc161490b8f8c0cea0e97940d20b89b))
* **react:** follow the page density in feedback and media controls ([fe3e94c](https://github.com/SckyzO/cosmos/commit/fe3e94c735321312d860f65368bc5fe9faf4b496))
* **react:** follow the page density in lists ([46c93c6](https://github.com/SckyzO/cosmos/commit/46c93c63afe130437803a6bddb7fda1ef8703c5a))
* **react:** follow the page density in navigation ([0c55dff](https://github.com/SckyzO/cosmos/commit/0c55dff6bedf034c9416b02a54c4ebb726485aa0))
* **react:** follow the page density in overlays ([f2333c9](https://github.com/SckyzO/cosmos/commit/f2333c9d93b091e62a7126376b43c05d3b5ba64c))
* **react:** follow the page density in settings and theme toggles ([4595c2c](https://github.com/SckyzO/cosmos/commit/4595c2c1bccf482b16a658787f1415c9a88238fc))
* **react:** follow the page density in table controls ([3987996](https://github.com/SckyzO/cosmos/commit/3987996d1f36c87dc33d832fb566320715d58ae0))
* **react:** follow the page density in the form controls ([6b621a0](https://github.com/SckyzO/cosmos/commit/6b621a0713f7e85fc3a19bac178ef0894f9a3285))
* **react:** follow the page density in the layout ([41078f8](https://github.com/SckyzO/cosmos/commit/41078f86ec23d4a2f22f9536d10db86bf8c01a03))
* **react:** follow the reading direction in radio-group arrow keys ([55bca05](https://github.com/SckyzO/cosmos/commit/55bca05fbc04d97d010ec21c342ab987121842b6))
* **react:** give the editor's lists and quotes their text's direction ([48145e3](https://github.com/SckyzO/cosmos/commit/48145e34d024ea1d0ef30448b9e6ddd83a92f9e6))
* **react:** isolate status badges, uptime legends and list values ([1b9d299](https://github.com/SckyzO/cosmos/commit/1b9d299ee7cecc856c80e8e9de2db6d1e2344441))
* **react:** isolate the EventCalendar weekday names ([f510eea](https://github.com/SckyzO/cosmos/commit/f510eeacb2efb98fb192f5688953bdf8db26d35a))
* **react:** isolate the KpiCard, TrendDelta and FileTile captions ([e6a44fb](https://github.com/SckyzO/cosmos/commit/e6a44fb70ffe683ac2151e55f66d7b8f79bc9194))
* **react:** isolate the meta items of PageHeader in right to left ([95a38ca](https://github.com/SckyzO/cosmos/commit/95a38ca3059344b7dcf44ecb0e55eddb909d637d))
* **react:** isolate the titles and sender names in right to left ([2a1bb30](https://github.com/SckyzO/cosmos/commit/2a1bb307462365b4aa0f4b4ad86b6a27f387a346))
* **react:** keep a FormRow's switch beside its label on phones ([b188258](https://github.com/SckyzO/cosmos/commit/b18825813e100e913cd165b05904bb0ea61736f5))
* **react:** keep the last replies of a Comment visible ([4a3dff6](https://github.com/SckyzO/cosmos/commit/4a3dff6ce228787c0cab0f87c71969bd6d3705fd))
* **react:** lay the Customizer out as its mockup does ([e6b86ff](https://github.com/SckyzO/cosmos/commit/e6b86ff214dfe86694d382e82c5f3110e49cc918))
* **react:** let MultiSelect keep its label for assistive technology ([f1871f3](https://github.com/SckyzO/cosmos/commit/f1871f3222b46bb12af8569cba05d6a754c932f0)), closes [#460](https://github.com/SckyzO/cosmos/issues/460)
* **react:** mirror AuditDiff in right to left ([14e819e](https://github.com/SckyzO/cosmos/commit/14e819e374e56a8ff26592fa76fea221a451c6f2))
* **react:** mirror DataTable and Table in right to left ([7c1f8c8](https://github.com/SckyzO/cosmos/commit/7c1f8c894ccd3485b75802431fab0137cf4dae6f))
* **react:** mirror Shell, Sidebar and Topbar in right to left ([c729a4a](https://github.com/SckyzO/cosmos/commit/c729a4a8e016b483150461cf47d336f34b3871db))
* **react:** mirror the Actions components in right to left ([d968d9f](https://github.com/SckyzO/cosmos/commit/d968d9f3781be06c79514114b81ff787aca5b72f))
* **react:** mirror the Atoms components in right to left ([53259cf](https://github.com/SckyzO/cosmos/commit/53259cff07f307584cb7cf9e75f80ba808e46548))
* **react:** mirror the Calendar and DatePicker in right to left ([60134c2](https://github.com/SckyzO/cosmos/commit/60134c23495aaa5e26848e8167b6582bc1938439))
* **react:** mirror the Chat components in right to left ([c0d4310](https://github.com/SckyzO/cosmos/commit/c0d43103e4318c48a139df334f04b1b26fae832b))
* **react:** mirror the CommentThread replies in right to left ([19b6288](https://github.com/SckyzO/cosmos/commit/19b628813bc8493d75d789030ddb338620d3a0a2))
* **react:** mirror the Data components in right to left ([45f281f](https://github.com/SckyzO/cosmos/commit/45f281fd0385f3d5b0bc7656e6d6887a9b2704e4))
* **react:** mirror the Feedback components in right to left ([dd89694](https://github.com/SckyzO/cosmos/commit/dd89694d43874b4e86f95f89fcf18e767b9e946d))
* **react:** mirror the Forms components in right to left ([85e7f22](https://github.com/SckyzO/cosmos/commit/85e7f222821844718290a46778d6532fa54f7d97))
* **react:** mirror the Layout components in right to left ([af523ea](https://github.com/SckyzO/cosmos/commit/af523eadf89c34ead170334800b63c02155230e9))
* **react:** mirror the Lists components in right to left ([3770150](https://github.com/SckyzO/cosmos/commit/37701503a296e2da22dcf58f4a5afe90eb36e62c))
* **react:** mirror the Media components in right to left ([7ec29c0](https://github.com/SckyzO/cosmos/commit/7ec29c0c09314c9045782a373b7400d4d45cb7b5))
* **react:** mirror the Monitoring components in right to left ([b61bc23](https://github.com/SckyzO/cosmos/commit/b61bc23c565276b22c2587867e2b1ea6e1e0ddf8))
* **react:** mirror the Navigation components in right to left ([be3dafb](https://github.com/SckyzO/cosmos/commit/be3dafb1dc9ecbf977f75b93d24adb6e6b337a20))
* **react:** mirror the Overlays components in right to left ([7dec0a9](https://github.com/SckyzO/cosmos/commit/7dec0a91643ef7e92fef07d89b84b44eebd2c678))
* **react:** mirror the Pages components in right to left ([b4a5185](https://github.com/SckyzO/cosmos/commit/b4a51858bb23694cc4b88a57d2f61df403192780))
* **react:** mirror the rich text editor in right to left ([c75e905](https://github.com/SckyzO/cosmos/commit/c75e905eadc75a2fe3cdf38b473fb79ca36a7bef))
* **react:** mirror the Settings components in right to left ([ae1914d](https://github.com/SckyzO/cosmos/commit/ae1914d5a60084819e2fb19e4fc886f4f6ac007f))
* **react:** mirror the Slider in right to left ([d0048df](https://github.com/SckyzO/cosmos/commit/d0048df03a0ac15b99236514d5c5d1503d7278ce))
* **react:** mirror the Typography components in right to left ([2db5779](https://github.com/SckyzO/cosmos/commit/2db5779d63100e95ba5c2b2a4f677ba1d4bcc9ca))
* **react:** name the Customizer's radius list radii ([daa036a](https://github.com/SckyzO/cosmos/commit/daa036a4097ba87f3019a6b26d4e5496e101491e))
* **react:** name the reading direction CosmosDirection ([6ee5553](https://github.com/SckyzO/cosmos/commit/6ee555375af04997d941d006d2d03b48ff76d0b8))
* **react:** point the Calendar month chevrons at their month in rtl ([259f547](https://github.com/SckyzO/cosmos/commit/259f547887277f78d9f6d5586f699e70d312cbba))
* **react:** put PageHeader's breadcrumb above the title ([730cf5b](https://github.com/SckyzO/cosmos/commit/730cf5b7cb0c5bf7aa4981b3ec64773d1d826c47))
* **react:** render EmptyState children under the description ([327134f](https://github.com/SckyzO/cosmos/commit/327134f2b99f722bcf5f274bb45612a6f5d7af2a))
* **react:** stack FormRow's label above the control below sm ([e4b03c0](https://github.com/SckyzO/cosmos/commit/e4b03c03ced09a0fd8f1cc588374283a2212cdf8))
* **theme:** rescale every corner with data-radius ([2bdea86](https://github.com/SckyzO/cosmos/commit/2bdea865a341d3052e9a1fe10a1c7875f6793f9f))


### Bug Fixes

* **react:** adapt the LogViewer row to the width of the viewer ([5f5d59c](https://github.com/SckyzO/cosmos/commit/5f5d59c3ecee9cd0f94aebf462163bff8855afdd)), closes [#460](https://github.com/SckyzO/cosmos/issues/460)
* **react:** align LogToolbar's source filter with the other controls ([7dc23f8](https://github.com/SckyzO/cosmos/commit/7dc23f86e3bc1d888b9041d6b6181ce93c6065b2)), closes [#460](https://github.com/SckyzO/cosmos/issues/460)
* **react:** align the AuditDiff headers to the start ([4d046e1](https://github.com/SckyzO/cosmos/commit/4d046e1c9046319939ad629eb0d7423ddeb379e9))
* **react:** give LogViewer's id props a plain type for the docs table ([ec6c1c2](https://github.com/SckyzO/cosmos/commit/ec6c1c20290f3f98bcf3f20dd960c013275e2cfd)), closes [#460](https://github.com/SckyzO/cosmos/issues/460)
* **react:** give the DataTable edit helpers a file name of their own ([8e0b283](https://github.com/SckyzO/cosmos/commit/8e0b28349e1c50001b09cdaaf3781933f407f4ef)), closes [#457](https://github.com/SckyzO/cosmos/issues/457)
* **react:** give the map attribution the panel's colours ([04ab484](https://github.com/SckyzO/cosmos/commit/04ab48438bb859ec5b74a4666acbc7c43a23043e))
* **react:** keep a paused LogViewer paused when a filter changes ([d06c2f6](https://github.com/SckyzO/cosmos/commit/d06c2f64b83ebd6196d615d3f177ecf44d336707)), closes [#460](https://github.com/SckyzO/cosmos/issues/460)
* **react:** keep a side Drawer inside a narrow screen ([6ac420b](https://github.com/SckyzO/cosmos/commit/6ac420b17b392f8691df0b9bab2384ace6abceb9))
* **react:** keep a tab's label and count in separate flex items ([e9e9529](https://github.com/SckyzO/cosmos/commit/e9e9529cabbcecf92f81b3be96fe6ebfec4d3ad2))
* **react:** keep a wide floating panel inside a narrow screen ([d5a617d](https://github.com/SckyzO/cosmos/commit/d5a617d3eff4a4c6ceb02ead340259ce7420bb0e))
* **react:** keep JobLog's ANSI text readable on a colour ([b1122fd](https://github.com/SckyzO/cosmos/commit/b1122fd10892f28a69a4282e61a6eebbd70186be))
* **react:** keep LogToolbar's search field the same width with a count ([32139da](https://github.com/SckyzO/cosmos/commit/32139daa2eb7a36cc8ffab753eccff19a25f685b)), closes [#460](https://github.com/SckyzO/cosmos/issues/460)
* **react:** keep the AvatarGroup overflow count in order in rtl ([021850f](https://github.com/SckyzO/cosmos/commit/021850fc821d00485b8722c37dd60657a5196aae))
* **react:** keep the first DataTable column wide in a wide table ([bcd711c](https://github.com/SckyzO/cosmos/commit/bcd711c4015952599da9974f391e7dad4873fc93)), closes [#457](https://github.com/SckyzO/cosmos/issues/457)
* **react:** keep the icon of LogToolbar's icon-only toggles at full size ([05a9d22](https://github.com/SckyzO/cosmos/commit/05a9d228cd13e882626459d0d9084243b917be24)), closes [#460](https://github.com/SckyzO/cosmos/issues/460)
* **react:** measure scroll edges in right to left ([5a356d2](https://github.com/SckyzO/cosmos/commit/5a356d2374ebb8e14010c9fed2d27fee60ca5025))
* **react:** parse highlightLines ranges in linear time ([d007671](https://github.com/SckyzO/cosmos/commit/d007671a9d8aedcba98b585b0119d5747ea149b8))
* **react:** render the inline Clock as a span ([643e307](https://github.com/SckyzO/cosmos/commit/643e307e44284236f109817a5262ff638715b149))
* **react:** title a drawer with an h2, as a modal is ([90f6311](https://github.com/SckyzO/cosmos/commit/90f63111fbd16ee589a10c92ecd51ed638cea8d6))
* **react:** trim a log line's end in linear time ([7f3df32](https://github.com/SckyzO/cosmos/commit/7f3df321912880bcb5b3e5a9019f1ada8e0f0f30))


### Code Refactoring

* **react:** align table cells to start and end ([1bd32cf](https://github.com/SckyzO/cosmos/commit/1bd32cf7b2ddd3b3dac6ad168fd1b9ce7016c5e3))
* **react:** align to start and end ([17f0dcb](https://github.com/SckyzO/cosmos/commit/17f0dcb72df27ac2c8e1fa1e7209365bd09aea24))
* **react:** name the icon and corner sides start and end ([d75552e](https://github.com/SckyzO/cosmos/commit/d75552e39b938ecf0ddf47cc6b5599b3b129b710))
* **react:** name the overlay sides start and end ([6c3c103](https://github.com/SckyzO/cosmos/commit/6c3c103162609f05b4ede86759082e599fbbbb20))
* **react:** name the slot and action sides start and end ([93d9a1d](https://github.com/SckyzO/cosmos/commit/93d9a1d6a40e39b1bdd6a05313ab61d797d38938))

## [0.3.0](https://github.com/SckyzO/cosmos/compare/@sckyzo/cosmos-react@0.2.0...@sckyzo/cosmos-react@0.3.0) (2026-10-27)


### ⚠ BREAKING CHANGES

* **react:** the default look of every toast changes. The status toasts (`success`, `info`, `warning`, `error`) are the AlertBanner tints on an opaque background in every theme, with a title in the intent color and a neutral description, where sonner's rich colors were. The untyped toast is the Cosmos neutral card in every theme (12px radius, gray border, opaque panel background), where sonner's black card showed in the dark themes. The Toaster no longer sets `richColors`, and `invert` has no effect on it. A `toastOptions` of your own replaces `unstyled` and the classes, as it replaced the classes before.
* **react:** Sidebar.Brand and Sidebar.Section no longer draw a line by default (pass `divider` to keep it), and rows have a 20px margin and a 40px height.

### Features

* **react:** Accordion trigger icon and open-item accent ([7902fef](https://github.com/SckyzO/cosmos/commit/7902fef8724c790ef722789e9c21ce05425723a3)), closes [#410](https://github.com/SckyzO/cosmos/issues/410)
* **react:** add a badge to SegmentedControl options ([caa8caf](https://github.com/SckyzO/cosmos/commit/caa8caf255dd318f928b3c061c4efd522bd81632))
* **react:** add a columns menu to DataTable ([228c2de](https://github.com/SckyzO/cosmos/commit/228c2de020a0b5c3d866f86b0183de80af22eea9))
* **react:** add a leading icon tile to PageHeader ([02d7ed5](https://github.com/SckyzO/cosmos/commit/02d7ed5595ebe03e4eeb0e2277356b1b2de033b0))
* **react:** add a masonry layout to ImageGrid ([7a41a01](https://github.com/SckyzO/cosmos/commit/7a41a01db1959639c4c206ede3e4e6e2d702d4f9))
* **react:** add a pills variant to Tabs ([ba42e49](https://github.com/SckyzO/cosmos/commit/ba42e4906c772e6a7936e2249b71cef5f174bee7))
* **react:** add a plain style to Clipboard ([472c114](https://github.com/SckyzO/cosmos/commit/472c11483013e9e754b60f4bfcda177477b012c9))
* **react:** add a rows-per-page select to DataTable ([43f2a79](https://github.com/SckyzO/cosmos/commit/43f2a7916459364f7fd2504b427aec8b4d99af68))
* **react:** add a Slider component ([65d8846](https://github.com/SckyzO/cosmos/commit/65d8846c4f1b8a2ad29c9bb8be5dff9488df70e3)), closes [#399](https://github.com/SckyzO/cosmos/issues/399)
* **react:** add a sm size to Toggle ([3101bdd](https://github.com/SckyzO/cosmos/commit/3101bdd4ebe2b91bace42b01535917c2299e43b0))
* **react:** add a stacked-card layout to DataTable on phones ([696978e](https://github.com/SckyzO/cosmos/commit/696978edca5860a4b8788b33936b2f98c5c355c7))
* **react:** add a success intent to Button ([711fcb7](https://github.com/SckyzO/cosmos/commit/711fcb7650a35711b3a037e4c8262ebd236b41a6))
* **react:** add a tooltip to collapsed sidebar items ([756cddb](https://github.com/SckyzO/cosmos/commit/756cddbba60de9cb2c0af480eb76fc7885136b2f))
* **react:** add an internal row windowing hook ([fa70617](https://github.com/SckyzO/cosmos/commit/fa70617bc5850858afd34bb13d75578a57c6bc54))
* **react:** add an opt-in system option to ThemeToggleTri ([c094a95](https://github.com/SckyzO/cosmos/commit/c094a95905c67f74a9c252e4285fb454ab08fc2f))
* **react:** add AuditDiff ([06a403c](https://github.com/SckyzO/cosmos/commit/06a403cd26ecce4ea4f839bfe5cc1feb3be6d964))
* **react:** add autoResize and maxRows to Textarea ([a34f9c4](https://github.com/SckyzO/cosmos/commit/a34f9c4c7ed70b43bec9eeb432748fbeb7d3aeab))
* **react:** add AvatarGroup and a status dot on Avatar ([ea63e78](https://github.com/SckyzO/cosmos/commit/ea63e784f09d2a9ae73ce885194a4af4c4f1f8d0))
* **react:** add BarList ([8d3373f](https://github.com/SckyzO/cosmos/commit/8d3373f6a14aa843ecb60284544a12c635f23300)), closes [#338](https://github.com/SckyzO/cosmos/issues/338)
* **react:** add Carousel.Thumbnails ([230d909](https://github.com/SckyzO/cosmos/commit/230d9090dfd5cd8b3edd6afb8c750685cea44428))
* **react:** add ChatMessageActions and the actions slot of ChatMessage ([345e923](https://github.com/SckyzO/cosmos/commit/345e9237e03291088e2fa6d64cf173c2a9a11eee))
* **react:** add ChatSources ([7525e90](https://github.com/SckyzO/cosmos/commit/7525e9099969db4745c61b451c8ee5957eb52062))
* **react:** add ChatToolCall ([0a47366](https://github.com/SckyzO/cosmos/commit/0a47366e19e343c1496adead54764303d78e299c))
* **react:** add children, bubble and aria-busy to ChatMessage ([0a4b489](https://github.com/SckyzO/cosmos/commit/0a4b4892efd00ece698097ad9f077da43dc370ad))
* **react:** add ColorInput ([65df73e](https://github.com/SckyzO/cosmos/commit/65df73e1166b327aa99b54202449be156860b46a))
* **react:** add CommentThread, Comment and CommentComposer ([910b80d](https://github.com/SckyzO/cosmos/commit/910b80d148e6c0941af32def2e8fea2b03300f50))
* **react:** add CSV export and a print layout to DataTable ([e09ab03](https://github.com/SckyzO/cosmos/commit/e09ab03161f79bc9fa9966e184bf1b3c480d4e9f))
* **react:** add danger intent and type-to-confirm to ConfirmationModal ([d7e68b1](https://github.com/SckyzO/cosmos/commit/d7e68b1a31b9dbdc9c1488cfb934206ae2a7edea))
* **react:** add DateTime, RelativeTime, Clock and Countdown ([e23b8be](https://github.com/SckyzO/cosmos/commit/e23b8be0f1dfb9819e6a7303f340c8c14db1b3e8))
* **react:** add FileTile ([314c024](https://github.com/SckyzO/cosmos/commit/314c024583c717910c8f6e685da4139c7c99ff82))
* **react:** add footer and a Stop button to ChatComposer ([39c3bd3](https://github.com/SckyzO/cosmos/commit/39c3bd39057fde653f48ac4e8a4ba4d18211fdc3))
* **react:** add icon, delta, chart, intent, loading and link to KpiCard ([8a4b691](https://github.com/SckyzO/cosmos/commit/8a4b6910f2374907b29b6d5d6c928cf8d612c7b9))
* **react:** add identity, id, description and amount table cells ([0d14284](https://github.com/SckyzO/cosmos/commit/0d142846af5e96723cfe213b55e1d1094f424514))
* **react:** add IntegrationCard meta slot, size category text-2xs ([ea17c88](https://github.com/SckyzO/cosmos/commit/ea17c88af8fb4e95427c4f9dcf1c3a7ae91eee29))
* **react:** add KanbanBoard ([8297ca9](https://github.com/SckyzO/cosmos/commit/8297ca9e0558307cc6dbe39a0ef30b00674fa30f))
* **react:** add LinkProvider for router links ([30805b9](https://github.com/SckyzO/cosmos/commit/30805b9eb0d091646ec65ad7dee80fba33ca61d8)), closes [#385](https://github.com/SckyzO/cosmos/issues/385)
* **react:** add manual mode and rowCount to DataTable ([e7759f5](https://github.com/SckyzO/cosmos/commit/e7759f5a3044a7023071741e0c9c68b4e39f150e))
* **react:** add Menu.CheckboxItem ([69f64b8](https://github.com/SckyzO/cosmos/commit/69f64b844b3045845b8f22079a0e2dc62ef201b0))
* **react:** add Menu.RadioItem ([11c3ee0](https://github.com/SckyzO/cosmos/commit/11c3ee0e03a03c362b28321d7d623dd582a1fd70))
* **react:** add MultiSelect ([db6620a](https://github.com/SckyzO/cosmos/commit/db6620a6b1186e8d1a3b646586c736698560f10b))
* **react:** add onFilesAdded and onReject to Dropzone ([4b3a50e](https://github.com/SckyzO/cosmos/commit/4b3a50e029a70b618f59032e8628516c16eafc0d))
* **react:** add onRowClick and rowHref to DataTable ([5e242c0](https://github.com/SckyzO/cosmos/commit/5e242c03a14b9743e9423ae2c43cbb240bfe6e96))
* **react:** add PhoneInput ([e4b2632](https://github.com/SckyzO/cosmos/commit/e4b26327ad6e0ea4184e9ce8a48ea706491d3076))
* **react:** add PipelineStages ([14c80c9](https://github.com/SckyzO/cosmos/commit/14c80c93307a1d1e1276219cafd15a14b54d3bb2))
* **react:** add ProfileHeader ([086f1ec](https://github.com/SckyzO/cosmos/commit/086f1ecfe5b86173f8a2651aed88b620eb009d5a))
* **react:** add ProgressRing ([8dfe17d](https://github.com/SckyzO/cosmos/commit/8dfe17d525cc0b52174079f5054b825ffc597b85))
* **react:** add Rating ([5aa2374](https://github.com/SckyzO/cosmos/commit/5aa237470cb51d7e38a9c9bd17b430832c656566))
* **react:** add RecordPager for detail pages ([6b2e64d](https://github.com/SckyzO/cosmos/commit/6b2e64dc8e2849c6f01446a4142a652cdfb36635))
* **react:** add RowActionsMenu for DataTable row actions ([50e0808](https://github.com/SckyzO/cosmos/commit/50e08083ad3e072f604d9a2bcd672cedb0c0dde3))
* **react:** add saved views to DataTable ([daabde1](https://github.com/SckyzO/cosmos/commit/daabde12033be60ac3fd1bf07af13ec01fbc172c))
* **react:** add SecretValue ([7aacbcd](https://github.com/SckyzO/cosmos/commit/7aacbcd5520d3ac6dbd7f3802e8a62068ff555c2))
* **react:** add segments and a legend to ProgressBar ([5d10d7b](https://github.com/SckyzO/cosmos/commit/5d10d7bab7517dc8863ce6b316ffa0730cf87fa3))
* **react:** add showEdges to Pagination ([d950c5a](https://github.com/SckyzO/cosmos/commit/d950c5a08330780e1e187e6f28ffa0747a4907b6))
* **react:** add Spinner intent, xs size and onDark ([712fb56](https://github.com/SckyzO/cosmos/commit/712fb56a1bacb5ef70e3bb972df5e7ea1cdb8d3b)), closes [#409](https://github.com/SckyzO/cosmos/issues/409)
* **react:** add split and cover variants to AuthLayout ([e478d9d](https://github.com/SckyzO/cosmos/commit/e478d9da30b7fe9af80679c0988865aabb7cd7ba))
* **react:** add SplitView ([30f8a1a](https://github.com/SckyzO/cosmos/commit/30f8a1a3e886d075beffb935722d6dfba63e30ae))
* **react:** add status tabs and controllable filters to DataTable ([697cc6c](https://github.com/SckyzO/cosmos/commit/697cc6c1f7c217e6f0a1c1e33d016a128c81ef7a))
* **react:** add swipe-to-close to Drawer ([8da63ed](https://github.com/SckyzO/cosmos/commit/8da63ed6bdc4cb849b807e7103d9a2c64eb2615d))
* **react:** add Tag ([5f89bd6](https://github.com/SckyzO/cosmos/commit/5f89bd6852899f6e02b9b45afb97b4dfdd283e3b))
* **react:** add TagInput ([24ff439](https://github.com/SckyzO/cosmos/commit/24ff439a56b8bdc7b82b8ac286490bf44b3f2761))
* **react:** add toCsv and a column exportValue ([efb9201](https://github.com/SckyzO/cosmos/commit/efb9201ae9760fe6dc234b960b8bf23a0dba0a4e))
* **react:** add TrendDelta ([51c7628](https://github.com/SckyzO/cosmos/commit/51c76281ade8eb573e3edd7e01973452a2d9abc2))
* **react:** add UploadQueue ([6b86985](https://github.com/SckyzO/cosmos/commit/6b86985ebcc0352128239ba293d5c194155dc25f))
* **react:** add VideoEmbed click-to-load facade ([5f1fe61](https://github.com/SckyzO/cosmos/commit/5f1fe61dba7ebeb4598d732621a90d007913cafe))
* **react:** add virtualize to DataTable ([14502b6](https://github.com/SckyzO/cosmos/commit/14502b6b6293129e6966e64d6b002069231f242f))
* **react:** AlertBanner accent appearance ([173982d](https://github.com/SckyzO/cosmos/commit/173982d55891ba8246d784123b012ed39451e7a8)), closes [#408](https://github.com/SckyzO/cosmos/issues/408)
* **react:** Avatar shape, ring and intent ([02f460f](https://github.com/SckyzO/cosmos/commit/02f460f95e18dd921c46a535c9fccba9c95b8097)), closes [#407](https://github.com/SckyzO/cosmos/issues/407)
* **react:** Badge lg size and shape ([9181ee3](https://github.com/SckyzO/cosmos/commit/9181ee3c8efcbbc71db6a6bc2b050f339f18ea40)), closes [#412](https://github.com/SckyzO/cosmos/issues/412)
* **react:** Button warning intent, square shape and link variant ([c3911c3](https://github.com/SckyzO/cosmos/commit/c3911c39146cdc271bba255055a927aacb578749)), closes [#406](https://github.com/SckyzO/cosmos/issues/406)
* **react:** Carousel indicators inside the slide ([a9fa334](https://github.com/SckyzO/cosmos/commit/a9fa3343cf6b6738013ad954814a8668cabfd7bb)), closes [#412](https://github.com/SckyzO/cosmos/issues/412)
* **react:** control the sort and the page of DataTable ([a85792c](https://github.com/SckyzO/cosmos/commit/a85792c11e21e05850dd8372e493e38d38a597bc))
* **react:** Drawer bottom sheet ([14a3965](https://github.com/SckyzO/cosmos/commit/14a396582a74aa360c91d2e4cbc4b182c7295457)), closes [#404](https://github.com/SckyzO/cosmos/issues/404)
* **react:** expand the collapsed Sidebar on hover ([2d832e5](https://github.com/SckyzO/cosmos/commit/2d832e5dfa8453ea98489eccb79c5ee43ac4a739)), closes [#383](https://github.com/SckyzO/cosmos/issues/383)
* **react:** extract ChatSuggestions from Chatbot ([f2b500e](https://github.com/SckyzO/cosmos/commit/f2b500e3ade5a8418e4fd03ad0ac0963f5055da9))
* **react:** fade the scrolling edges of tables, pin the first column ([cd35ff8](https://github.com/SckyzO/cosmos/commit/cd35ff822695789fbc71e398f6d9fb988b7ebfcd))
* **react:** guard the CSV header row against formulas ([91476f3](https://github.com/SckyzO/cosmos/commit/91476f3eac054192094769939fcd5013c71724f0))
* **react:** icon and intent on EmptyState ([28abe46](https://github.com/SckyzO/cosmos/commit/28abe465b5e3c511f4c3ec96cad30bed4c60c520)), closes [#400](https://github.com/SckyzO/cosmos/issues/400)
* **react:** intent per Timeline item ([d553a1e](https://github.com/SckyzO/cosmos/commit/d553a1e1ca1141ea1be8742126d2574a1fe0d968)), closes [#403](https://github.com/SckyzO/cosmos/issues/403)
* **react:** keep DataTable rows on screen while it reloads ([558b3c1](https://github.com/SckyzO/cosmos/commit/558b3c11e4884455c0e3802f22cc2640947d3513))
* **react:** Link intent ([2aa5895](https://github.com/SckyzO/cosmos/commit/2aa589528d672132d5026cac8f459bfaff5def7c)), closes [#412](https://github.com/SckyzO/cosmos/issues/412)
* **react:** make DataTable's density controllable, type its sort ([4d84d01](https://github.com/SckyzO/cosmos/commit/4d84d01c1a78b430ab184197c6aa83cdc01fde99))
* **react:** make virtualized row height follow the text size ([02be2f7](https://github.com/SckyzO/cosmos/commit/02be2f7bf66220517a5419944e6e8195956a166d))
* **react:** open the Shell sidebar as a drawer below lg ([a617101](https://github.com/SckyzO/cosmos/commit/a61710184f08b74befdaa4705c56befdd4f89bea))
* **react:** Pagination Previous and Next text labels ([be3f6ab](https://github.com/SckyzO/cosmos/commit/be3f6ab9701e45d46905ab2864d5ca01036f8f0c)), closes [#411](https://github.com/SckyzO/cosmos/issues/411)
* **react:** pin AppearanceMenu headings and add a Reset action ([1c1e615](https://github.com/SckyzO/cosmos/commit/1c1e6152c3a04eff554a874ad48e018566bf2717))
* **react:** ProgressBar neutral intent ([e5f5337](https://github.com/SckyzO/cosmos/commit/e5f5337d86f04a60d5358c2450baba9e1f48dae7)), closes [#412](https://github.com/SckyzO/cosmos/issues/412)
* **react:** render internal links through LinkProvider ([0aa9e6c](https://github.com/SckyzO/cosmos/commit/0aa9e6c8db0f832a7bc52de9b46760cc59bcaff1)), closes [#385](https://github.com/SckyzO/cosmos/issues/385)
* **react:** Ribbon pill shape ([af98e8c](https://github.com/SckyzO/cosmos/commit/af98e8c98dd75f5d4f5a37cda9cd2df109eab719)), closes [#412](https://github.com/SckyzO/cosmos/issues/412)
* **react:** show the brand in the Topbar on small screens ([f14ef59](https://github.com/SckyzO/cosmos/commit/f14ef597e20d55230b28c860404345b15f319347))
* **react:** Sidebar defaults and styles from rackscope ([5e51966](https://github.com/SckyzO/cosmos/commit/5e51966f50ebb536c1d46caf8e3a9bb49365efa5)), closes [#381](https://github.com/SckyzO/cosmos/issues/381)
* **react:** Sidebar width follows its content up to maxWidth ([f87c439](https://github.com/SckyzO/cosmos/commit/f87c439fb21b7653d67607748a44274fffcffae1)), closes [#384](https://github.com/SckyzO/cosmos/issues/384)
* **react:** success state on fields and OtpInput ([e6e7092](https://github.com/SckyzO/cosmos/commit/e6e70922aa46054b48d597619d843ceef3938d29)), closes [#405](https://github.com/SckyzO/cosmos/issues/405)
* **react:** Tabs raised variant ([9a9e292](https://github.com/SckyzO/cosmos/commit/9a9e292c126d13fdec4ceebe36a51ce1dce49b1d)), closes [#402](https://github.com/SckyzO/cosmos/issues/402)
* **react:** Toast uses the shared intent palette ([8c3e435](https://github.com/SckyzO/cosmos/commit/8c3e4358398315552ee540d537906a9e63b49e89)), closes [#401](https://github.com/SckyzO/cosmos/issues/401) [#326](https://github.com/SckyzO/cosmos/issues/326)
* **react:** tree rendering for nested Sidebar sub-menus ([93365d8](https://github.com/SckyzO/cosmos/commit/93365d87e2e60812b9fbe180b7d0c6d850198e8a)), closes [#382](https://github.com/SckyzO/cosmos/issues/382)


### Bug Fixes

* **react:** build the saved state on the success intent ([5b6ca38](https://github.com/SckyzO/cosmos/commit/5b6ca388bcfb6c221d93fdda300e861b04263f0a))
* **react:** give DataTable and Table one header cell style ([ed27503](https://github.com/SckyzO/cosmos/commit/ed2750349ef407982cfee7099303e6d0e2dcc206))
* **react:** hide a closed Drawer that runs no slide-out ([548c4f1](https://github.com/SckyzO/cosmos/commit/548c4f12db4ca710529ba38268f81a3ad5f5631c)), closes [#397](https://github.com/SckyzO/cosmos/issues/397)
* **react:** keep a Tabs strip reachable when no tab is selected ([3c565cc](https://github.com/SckyzO/cosmos/commit/3c565cc97fe779f17e9bc8fdbda01d94fc191932))
* **react:** keep AvatarGroup initials clear of the next avatar ([a18233a](https://github.com/SckyzO/cosmos/commit/a18233a8f5754b171c639576ba35461be85d03c4)), closes [#339](https://github.com/SckyzO/cosmos/issues/339)
* **react:** keep DataTable selection and action columns at their width ([248ba4e](https://github.com/SckyzO/cosmos/commit/248ba4e05cd8cc2185ee8f475bd7eba1f5a51d79))
* **react:** keep the AvatarUploader spinner white in dark themes ([652911b](https://github.com/SckyzO/cosmos/commit/652911ba2776202fa1a918d7911858464acdfae4)), closes [#409](https://github.com/SckyzO/cosmos/issues/409)
* **react:** keep the CommandPalette listbox valid when nothing matches ([d11c639](https://github.com/SckyzO/cosmos/commit/d11c639f041b679e23ea6366fd64762b6ed68eaa))
* **react:** keep the neutral light badge visible on dark cards ([e9843e8](https://github.com/SckyzO/cosmos/commit/e9843e813aed4023f7d0a220b461602f328b0943))
* **react:** keep the table header while loading, empty or failed ([8fe5903](https://github.com/SckyzO/cosmos/commit/8fe59033a4e092b459d6a6c0e21e6bcb0af85ad5))
* **react:** make disabled and folder tabs readable ([50cb9cf](https://github.com/SckyzO/cosmos/commit/50cb9cfd9f06c2b5903553b63c32caac22b9f2ec))
* **react:** make Resend code a 44px ghost button ([4a02857](https://github.com/SckyzO/cosmos/commit/4a0285786eeae9d660fd4160db0de332559038a4))
* **react:** make Table stripes visible in dark themes ([47edfd9](https://github.com/SckyzO/cosmos/commit/47edfd9999493fceaa275558acc43ca038b1eb67))
* **react:** measure table overflow before the first paint ([b3a6172](https://github.com/SckyzO/cosmos/commit/b3a617216bc07c8cb400f2b2c184c1704757d11c))
* **react:** raise the ErrorPage numeral to 3:1 contrast ([d9a0c37](https://github.com/SckyzO/cosmos/commit/d9a0c3735bca45dc5fd97c6e0005ad4d0b95b55c))
* **react:** render the card's brand title as a paragraph ([60c3cf3](https://github.com/SckyzO/cosmos/commit/60c3cf374fd1253b32e6ddc4021c00917c9587d4)), closes [#446](https://github.com/SckyzO/cosmos/issues/446)
* **react:** set sticky StackedList headings apart as a band ([0984336](https://github.com/SckyzO/cosmos/commit/0984336b37cb6e778889338268c8076cf4514c48))
* **react:** show a sort icon on every sortable DataTable column ([228f38d](https://github.com/SckyzO/cosmos/commit/228f38df7cdb6ecee47ecdd22daac86fb19cc6d2))
* **react:** stack the sign-up name fields below sm ([9e2b187](https://github.com/SckyzO/cosmos/commit/9e2b187df08f1220f6bf8dd2fd0b95128fc16a05))
* **react:** stack vertical CheckboxGroup and RadioGroup options ([e0556b7](https://github.com/SckyzO/cosmos/commit/e0556b78a76267dde47ef6cf1f7f3ce2e8fd1405)), closes [#388](https://github.com/SckyzO/cosmos/issues/388)
* **react:** stop ChatComposer scrolling a multi-line message ([84b891f](https://github.com/SckyzO/cosmos/commit/84b891fe7e73d33dacb23def3a937feeaf19f50a))
* **react:** strengthen the Card border in dark themes ([3010bde](https://github.com/SckyzO/cosmos/commit/3010bde6e2b10168190968022ed72e1c9fbff267))
* **react:** trim a link's trailing punctuation in linear time ([92eb174](https://github.com/SckyzO/cosmos/commit/92eb17437570df9c3606f2875d56443adccdf855))

## [0.2.0](https://github.com/SckyzO/cosmos/compare/@sckyzo/cosmos-react@0.1.0...@sckyzo/cosmos-react@0.2.0) (2026-10-21)


### ⚠ BREAKING CHANGES

* **react:** remove the unused PageCard

### Features

* **react:** add a built-in collapse button to Sidebar ([3c0a686](https://github.com/SckyzO/cosmos/commit/3c0a686c31995ac740e310228ed3a4395851818a)), closes [#157](https://github.com/SckyzO/cosmos/issues/157)
* **react:** add a comfortable density to DataTable ([1b373b8](https://github.com/SckyzO/cosmos/commit/1b373b8a0bddee77443ea4b546bbc11028de571d)), closes [#157](https://github.com/SckyzO/cosmos/issues/157)
* **react:** add a folder variant to Tabs ([120883f](https://github.com/SckyzO/cosmos/commit/120883f9c1357a4f40996a4b4cffd172c9bd3fd4)), closes [#157](https://github.com/SckyzO/cosmos/issues/157)
* **react:** add a title line to Tooltip ([d0b9cf8](https://github.com/SckyzO/cosmos/commit/d0b9cf85b584fafe2026fa55aa05b37428dfc435)), closes [#157](https://github.com/SckyzO/cosmos/issues/157)
* **react:** add an alternating Timeline variant ([f2e177a](https://github.com/SckyzO/cosmos/commit/f2e177a584281022a25ce36529bd2d0890792b28)), closes [#157](https://github.com/SckyzO/cosmos/issues/157)
* **react:** add arrow and delay props to Tooltip ([8c8f010](https://github.com/SckyzO/cosmos/commit/8c8f010908a19cc8a7c1daca7adffae56abe9fdb)), closes [#157](https://github.com/SckyzO/cosmos/issues/157)
* **react:** add EventCalendar month view ([35d0972](https://github.com/SckyzO/cosmos/commit/35d097276b9cbdb7a4fb2deb1207880c4b97c6ae)), closes [#157](https://github.com/SckyzO/cosmos/issues/157)
* **react:** add font and text size pickers to AppearanceSettings ([54c19e6](https://github.com/SckyzO/cosmos/commit/54c19e681b16a6cf6355f040c0aa4a120af92dad)), closes [#157](https://github.com/SckyzO/cosmos/issues/157)
* **react:** add font and text size to applyAppearance ([91274a4](https://github.com/SckyzO/cosmos/commit/91274a48dd1a590b41b91fcc09b571b368a03024)), closes [#157](https://github.com/SckyzO/cosmos/issues/157)
* **react:** add group and meta fields to Timeline items ([10d3ad4](https://github.com/SckyzO/cosmos/commit/10d3ad4d0101e51ca4f92a3a480803fb78a5201a)), closes [#157](https://github.com/SckyzO/cosmos/issues/157)
* **react:** add success, warning and danger Tooltip variants ([efb3d2c](https://github.com/SckyzO/cosmos/commit/efb3d2c659837eb38e47c459ab44398cddb346af)), closes [#157](https://github.com/SckyzO/cosmos/issues/157)
* **react:** let CodeBlock take a highlight function ([8ca9d7d](https://github.com/SckyzO/cosmos/commit/8ca9d7d4b7e40d10d4fb7128770f70b952ef4933))
* **react:** let Shell put the collapse control in the sidebar ([5b2e820](https://github.com/SckyzO/cosmos/commit/5b2e8208a4ddba03ac5fa9e1dc2d62eb66491141)), closes [#157](https://github.com/SckyzO/cosmos/issues/157)
* **react:** nest Sidebar sub-menus and indent them automatically ([478b553](https://github.com/SckyzO/cosmos/commit/478b553f2202d32be282c434b01f7cc23f8dd726)), closes [#157](https://github.com/SckyzO/cosmos/issues/157)
* **react:** open collapsed Sidebar sub-menus in a side panel ([51fe834](https://github.com/SckyzO/cosmos/commit/51fe834574686b71cff0e51cb2fac91eedeb933e)), closes [#157](https://github.com/SckyzO/cosmos/issues/157)
* **react:** show keyboard shortcuts in Tooltip ([a3b8e32](https://github.com/SckyzO/cosmos/commit/a3b8e32077f709a1f6debf196c813683665c363d)), closes [#157](https://github.com/SckyzO/cosmos/issues/157)


### Bug Fixes

* **react:** draw the Navbar menu button focus ring in the accent colour ([73171ef](https://github.com/SckyzO/cosmos/commit/73171efbe804c24d46dddd86eccadda6de93d3a3)), closes [#157](https://github.com/SckyzO/cosmos/issues/157)
* **react:** drop the straight divider between Stepper panels ([3f0aa26](https://github.com/SckyzO/cosmos/commit/3f0aa267b84f2bd95cd5853cedbd878fc52a5d39)), closes [#157](https://github.com/SckyzO/cosmos/issues/157)
* **react:** focus OtpInput on mount without scrolling the page ([5be2f51](https://github.com/SckyzO/cosmos/commit/5be2f5159e217588451c6a123615a89f896bdc3c)), closes [#157](https://github.com/SckyzO/cosmos/issues/157)
* **react:** give the dark Navbar its own text colour ([99f3fca](https://github.com/SckyzO/cosmos/commit/99f3fcaaa2e84168fa97e2a25845f854ad9570e4)), closes [#157](https://github.com/SckyzO/cosmos/issues/157)
* **react:** give the light Navbar menu button dark-theme colours ([63ecfb3](https://github.com/SckyzO/cosmos/commit/63ecfb39355c37a46d113c6b17cc7f8e47418a6a)), closes [#157](https://github.com/SckyzO/cosmos/issues/157)
* **react:** keep ContentStackedList meta items on one line ([54c53b6](https://github.com/SckyzO/cosmos/commit/54c53b648f13042c3a29529cada28ade045d6d6d)), closes [#157](https://github.com/SckyzO/cosmos/issues/157)
* **react:** keep PageHeader meta icons at full size ([a041e37](https://github.com/SckyzO/cosmos/commit/a041e378a1faf7283fb213a8b0b244813e521896)), closes [#157](https://github.com/SckyzO/cosmos/issues/157)
* **react:** keep StackedList trailing actions above the row link ([fc1b669](https://github.com/SckyzO/cosmos/commit/fc1b6693fbf9aabb60f6f23b37a10bd06f222d56)), closes [#157](https://github.com/SckyzO/cosmos/issues/157)
* **react:** keep the active Navbar item unchanged on hover ([1ae1615](https://github.com/SckyzO/cosmos/commit/1ae1615f461c2d0839b450d56743209144bb5e0e)), closes [#157](https://github.com/SckyzO/cosmos/issues/157)
* **react:** keep the StepperInput arrows inside the control ([2db4de4](https://github.com/SckyzO/cosmos/commit/2db4de49641717b59e02a439fbe5cf34a3a52574))
* **react:** let Navbar parts inherit the theme of their Navbar ([59df5a6](https://github.com/SckyzO/cosmos/commit/59df5a61db52f7b1c0b27ddce88a05ec03fba9f7)), closes [#157](https://github.com/SckyzO/cosmos/issues/157)
* **react:** let the AppearanceMenu panel scroll on short screens ([8a8a9a3](https://github.com/SckyzO/cosmos/commit/8a8a9a32635cb680ad99a2920848f7330e16e289)), closes [#157](https://github.com/SckyzO/cosmos/issues/157)
* **react:** make the NarrowStackedList header opaque in dark themes ([3b9e8d8](https://github.com/SckyzO/cosmos/commit/3b9e8d80523e4d68e49ac77a6c3e38c918542e43)), closes [#157](https://github.com/SckyzO/cosmos/issues/157)
* **react:** open Tooltip on keyboard focus and close it on Escape ([0e0df6d](https://github.com/SckyzO/cosmos/commit/0e0df6de85b776e5044f6a7ff2d24f51d3d2f75a)), closes [#157](https://github.com/SckyzO/cosmos/issues/157)
* **react:** render NarrowStackedList trailing next to a description ([6702de7](https://github.com/SckyzO/cosmos/commit/6702de7f9fb6c442052de9979f8e25eb0fd15149)), closes [#157](https://github.com/SckyzO/cosmos/issues/157)
* **react:** round the outer corner of each GridList footer action ([b2aa540](https://github.com/SckyzO/cosmos/commit/b2aa540688582a0e77abfaff50caddcb6c4e6f3b)), closes [#157](https://github.com/SckyzO/cosmos/issues/157)
* **react:** show focus on the StepperInput ([05ad9c2](https://github.com/SckyzO/cosmos/commit/05ad9c29c78557116b2ee2c43658f5d328d51c55))
* **react:** stop circular Buttons from squeezing their icon ([e5f803a](https://github.com/SckyzO/cosmos/commit/e5f803a54d6223a649cee2556e8eaf9a1ee0d946))
* **react:** wrap PageHeader actions under the title when narrow ([3ea70ff](https://github.com/SckyzO/cosmos/commit/3ea70ffc83a46e898247048c652848e1dda12d2e)), closes [#157](https://github.com/SckyzO/cosmos/issues/157)


### Code Refactoring

* **react:** remove the unused PageCard ([b307885](https://github.com/SckyzO/cosmos/commit/b307885d42cb8df9c84a19455d642bf65bf86676)), closes [#157](https://github.com/SckyzO/cosmos/issues/157)

## [0.1.0](https://github.com/SckyzO/cosmos/compare/@sckyzo/cosmos-react@0.0.3...@sckyzo/cosmos-react@0.1.0) (2026-10-20)


### ⚠ BREAKING CHANGES

* **react:** ThemeToggleTri's 'oled' mode is now 'deep-blue' and the oledLabel prop is replaced by deepBlueLabel.

### Features

* **react:** add align and aria-label to Popover.Content ([d4c39bd](https://github.com/SckyzO/cosmos/commit/d4c39bd28e9b0e27fadd08f932aa6debbecaff01))
* **react:** add AppearanceMenu for picking theme and accent in a top bar ([5181ad7](https://github.com/SckyzO/cosmos/commit/5181ad7eb3d06c693fbc602500901536383978a6))
* **react:** add AppearanceSettings and deep-blue ThemeToggleTri mode ([597f714](https://github.com/SckyzO/cosmos/commit/597f714ba4a22076dd9d11ffeffca222b34d0df6))


### Bug Fixes

* **react:** stretch PaletteCard label rows to the card's height ([de3aba7](https://github.com/SckyzO/cosmos/commit/de3aba7397b0ceb8bb8540e47997fe8ec9168b7f))

## [0.0.3](https://github.com/SckyzO/cosmos/compare/@sckyzo/cosmos-react@0.0.2...@sckyzo/cosmos-react@0.0.3) (2026-07-17)


### Bug Fixes

* **react:** accessibility of overlay components ([d9ca403](https://github.com/SckyzO/cosmos/commit/d9ca40360bd7e7d7f61a6a23d406018996b6dee5))
* **react:** add menu semantics and keyboard nav to Dropdown ([f60d06f](https://github.com/SckyzO/cosmos/commit/f60d06fe451af570967824d970a359001d9ba0a1))
* **react:** export the 7 unreachable page components ([1b7d60c](https://github.com/SckyzO/cosmos/commit/1b7d60c647d609b02ea704374fca56aa3a7018b5))
* **react:** give ConfirmationModal a unique title id and focus trap ([0a703c4](https://github.com/SckyzO/cosmos/commit/0a703c43e13a514b061d31dc8aeda2cbd9ee5b86))
* **react:** trap focus and name Modal and Drawer dialogs ([53564d1](https://github.com/SckyzO/cosmos/commit/53564d1a65e96c29849e8581b1b22c25d04545bd))

## [0.0.2] - 2026-05-21

Packaging/metadata only — no component or API changes.

### Changed

- Sharper npm package description.
- First release published via npm OIDC trusted publishing (provenance attached).

## [0.0.1] - 2026-05-20

First test release.

### Added

- 135+ React 19 components organised by responsibility across the Storybook
  sidebar groups: Atoms, Forms, Data, Status, Feedback, Overlays, Navigation,
  Actions, Layout, Lists, Tables, Settings, Typography, plus full-page
  templates under Pages and Foundations.
- Ships ESM + CJS + type declarations (`dist/`), built with tsup.
- `@sckyzo/cosmos-theme` as a dependency for the design tokens; `react` and
  `react-dom` 19 as peer dependencies.
- Dark/light theming throughout via the Cosmos CSS variables.
