# Demo structure: user profile page

Every theme is shown on this same page, so themes can be compared. It fixes what is on the page, in
which order and with which text. How it looks, and the exact layout, belong to the theme.

You can change this file: add, remove, reorder or reword parts. Each part is one line that starts
with its id in backquotes. In a demo, the element for that part has `data-demo="<id>"`, and
`tools/check-demo.sh` checks that no part is missing.

## Page header
- `app-bar`: product name "Placeholder App", and a small avatar
- `nav`: links Home, Projects, Profile (current), Help
- `search`: search field, placeholder "Search"
- `breadcrumb`: Home / Account / Profile

## Profile summary
- `avatar`: large picture placeholder with the initials AS
- `heading`: "Alex Sample", with the subtitle "Product designer, Example City"
- `badges`: Active, Pro plan, 3 new
- `progress`: "Profile 70% complete"

## Tabs
- `tabs`: Profile (selected), Security, Notifications, Billing (disabled). The form below is the
  Profile panel. The Security and Notifications panels hold one line of text each.

## Form: Personal details
- `text`: Full name, "Alex Sample", required
- `email`: Email, "alex@example.com", with the help text "We never share it."
- `password`: Password, with a show/hide button
- `tel`: Phone, empty, with a placeholder
- `url`: Website, "not a link", in the error state with the message "Enter a full address, such as https://example.com"
- `date`: Date of birth
- `readonly`: Member ID, "000-000", read only
- `disabled-field`: Company, "Set by your admin", disabled
- `textarea`: Bio, with a character count

## Form: Preferences
- `select`: Country, a drop-down list
- `combobox`: Time zone, a text field with suggestions
- `multiselect`: Skills, with the removable tags Research, Prototyping, Writing
- `number`: Weekly hours, 32, with step buttons
- `range`: Text size, a slider that shows its value
- `color`: Accent colour
- `time`: Daily summary at 09:00
- `file`: Profile picture, a file picker with a drop area
- `radio`: Visibility: Public, Team only (selected), Private
- `checkbox`: Email me about: Comments (checked), Mentions (unchecked), All updates (partly checked), Offers (disabled)
- `switch`: Two-step sign-in (on), Beta features (off)
- `segmented`: Theme: Light, Dark, Auto (selected)

## Buttons
- `button-primary`: Save changes
- `button-secondary`: Cancel
- `button-text`: Reset to defaults
- `button-danger`: Delete account
- `button-icon`: an icon-only button, with an accessible name
- `button-disabled`: Publish, disabled
- `button-loading`: Saving, with a spinner

## Table: Recent sessions
- `table`: columns Select, Device, Place, Last active, Status, Actions; 5 rows, one of them selected;
  Last active is the sorted column
- `pagination`: Previous, 1 (current), 2, 3, Next

## Messages and overlays
Shown open and in the page flow, so that a picture includes them.
- `alerts`: one each of info, success, warning and error
- `tooltip`: "Copied to clipboard"
- `menu`: Edit, Duplicate, Delete, with a divider before Delete
- `dialog`: "Delete account?", one line of text, and the buttons Cancel and Delete
- `accordion`: two sections, the first open
- `empty-state`: "No projects yet", with the button Create project

## States
- `states`: a text field and a primary button, each shown as normal, hover, focus, active and disabled, with labels

## Page footer
- `footer`: "Placeholder footer", with links Terms and Privacy
