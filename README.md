# CampusConnect — University Events Portal

A responsive university event portal where students can discover campus
activities, view event information, register for events, and manage
their bookings. The application also provides an event-management
interface for creating, editing, and deleting events.

Built as an individual project for the **Mobile and Web Development**
course at **Budapest University of Technology and Economics (BME)**.

------------------------------------------------------------------------

## Overview

CampusConnect brings the main tasks involved in managing university
events into one interface:

- Students can browse the event catalogue, search for events, filter by
  category, and sort the results.
- Each event provides its details, date, location, capacity, and current
  availability.
- Students can register through a validated form and view their
  registrations as tickets.
- Organisers can maintain the catalogue through an event-management
  section.
- Changes are saved in the browser and restored when the application is
  reopened from the same origin.

The application is intentionally **client-side**. It does not require a
backend server, database server, user accounts, or a build process.

## Features

### Event discovery

- Responsive event cards with the event title, category, description,
  date, location, and capacity information.
- A details view for reading the full event description and information.
- Search by event title, location, or description.
- Category filtering, including an option to display all categories.
- Sorting options for browsing events.
- Combined search, category filtering, and sorting: changing one control
  does not unexpectedly clear the other selections.
- A useful empty state when no events match the current search and
  filters.
- Availability information calculated from event capacity and current
  registrations.

### Registration management

- Registration form with full name, email address, and attendance
  confirmation.
- Client-side validation with clear feedback for invalid or missing
  information.
- Case-insensitive duplicate prevention: the same email address cannot
  register for the same event twice.
- Capacity checks prevent registration when an event is full.
- Successful registration updates the available-place count, the user’s
  registration list, and the management information without requiring a
  page reload.
- Registration tickets display the selected event and attendee
  information.
- Users can cancel a registration after confirming the action.

### Event administration

- Add new events through a form.
- Edit existing events using their current information as the starting
  values.
- Delete events after a confirmation step.
- Manage event title, category, date and time, location, description,
  and capacity.
- View the number of registrations for each event in the management
  table.
- Prevent invalid capacity values and prevent an event’s capacity from
  being reduced below its current number of registrations.
- Keep registrations associated with the same event when its details are
  edited.
- Remove registrations associated with an event when that event is
  deleted.

### Interface and responsive design

- Custom visual styling built on top of Bootstrap.
- Consistent colour variables, spacing, cards, buttons, form controls,
  and modal layouts.
- Category badges and availability indicators.
- Responsive layouts for desktop, tablet, and mobile-sized screens.
- Clear empty states, success messages, validation feedback, and
  confirmation prompts.
- Form labels and semantic controls to make the interface easier to
  understand and use.

## Technologies

| Technology         | Purpose                                                                          |
|--------------------|----------------------------------------------------------------------------------|
| HTML5              | Page structure, forms, and application sections                                  |
| CSS3               | Custom styling, layout, responsive adjustments, and visual states                |
| Bootstrap 5.3.3    | Responsive grid, navigation, buttons, form controls, and modals                  |
| Vanilla JavaScript | Application state, DOM rendering, validation, event handling, and business rules |
| JSON               | Initial event catalogue                                                          |
| Fetch API          | Asynchronous loading of the initial event data                                   |
| localStorage       | Saving and restoring events and registrations in the browser                     |
| Python 3           | Optional local HTTP server for running the project                               |

No JavaScript framework, package manager, backend, or database is
required. Bootstrap is loaded from a CDN, so an internet connection is
needed when running the application.

## Project structure

``` text
CampusConnect/
├── index.html
├── css/
│   └── styles.css
├── js/
│   └── app.js
├── data/
│   └── events.json
└── README.md
```

| File               | Responsibility                                                                                                                     |
|--------------------|------------------------------------------------------------------------------------------------------------------------------------|
| `index.html`       | Page structure, navigation, catalogue controls, registration area, management section, forms, and modal containers                 |
| `css/styles.css`   | Design variables, page styling, event cards, category badges, availability indicators, modal styling, and responsive rules         |
| `js/app.js`        | Initialisation, data loading, rendering, search/filter/sort behaviour, registration, event management, validation, and persistence |
| `data/events.json` | Initial event data loaded when there is no valid saved application state                                                           |
| `README.md`        | Project overview, features, technical information, and run instructions                                                            |

## Running the project locally

### Requirements

- Python 3.
- A modern web browser.
- Internet access to load Bootstrap from its CDN.

### Start the local server

1.  Download or clone the repository.

2.  Open a terminal in the project root — the folder containing
    `index.html`.

3.  Start a local HTTP server.

    **Windows:**

    ``` bash
    py -m http.server 8000
    ```

    **macOS / Linux:**

    ``` bash
    python3 -m http.server 8000
    ```

4.  Keep the terminal open and visit:

    ``` text
    http://localhost:8000
    ```

5.  To stop the server, return to the terminal and press `Ctrl+C`.

> **Important:** Run the project through a local HTTP server instead of
> opening `index.html` directly. The application uses `fetch()` to load
> `data/events.json`, and browsers generally restrict this request when
> the page is opened using the `file://` protocol.

If port `8000` is already in use, start the server on another port, for
example `8001`, and visit `http://localhost:8001`.

## How the application works

### Initial data loading

The initial event catalogue is stored in `data/events.json`. When the
application starts, it first attempts to restore previously saved events
and registrations from `localStorage`.

If valid saved data is available, the application restores it and
renders the corresponding views. If no saved state is available, the
application loads the initial catalogue asynchronously using the Fetch
API.

The loading process checks whether the HTTP response was successful
before parsing the JSON. Errors such as an unsuccessful response,
network failure, or invalid JSON are handled with user-facing feedback
rather than leaving the page in an unexplained state.

### Data model

The application maintains two main collections:

**Events**

Each event contains information such as:

- `id` — unique event identifier.
- `title` — event title.
- `category` — event category.
- `date` — event date and time.
- `location` — event location.
- `description` — event description.
- `capacity` — maximum number of attendees.

**Registrations**

Each registration stores:

- `registrationId` — unique registration identifier.
- `eventId` — identifier of the event being booked.
- `name` — attendee’s name.
- `email` — attendee’s email address.

The `eventId` connects a registration to its event. This relationship
allows the application to display the correct event information on a
registration ticket and to update those details when an event is edited.

New identifiers are generated with the browser’s `crypto.randomUUID()`
API.

### Availability calculation

Available places are derived from the event’s capacity and the number of
registrations linked to it:

``` text
available places = event capacity - number of registrations
```

The application calculates availability from the current data instead of
maintaining a separate saved counter. This keeps the displayed seat
count consistent after registration, cancellation, editing, and
deletion.

### Search, filtering, and sorting

The catalogue controls work together. The application reads the current
search text, selected category, and sort option, then produces the
displayed event list from the underlying event collection.

Search is case-insensitive and checks the event title, location, and
description. Category filtering narrows the matching events, while
sorting changes their display order. The underlying event collection is
not modified just to display a filtered or sorted result.

Category options are based on the categories currently present in the
event data. This means a category introduced through event management
can be included in the filter options without manually adding a separate
filter option in the HTML.

### Registration workflow

When a user chooses to register:

1.  The application identifies the selected event and opens the
    registration form.
2.  The form is prepared for a new attempt, clearing previous values and
    validation styling.
3.  The user enters a name and email address and confirms attendance.
4.  The application validates the input and checks that the selected
    event still exists.
5.  It checks the current availability and prevents duplicate
    registrations for the same event and email address.
6.  If the registration is valid, the new registration is added and the
    updated application state is saved.
7.  The registration view, event availability, and management
    information are refreshed.

Invalid input does not create a registration. Feedback is displayed
beside the relevant fields or in the form so the user can correct the
problem.

The registration form is reset when a new event registration is opened.
This prevents values or validation indicators from a previous attempt
from appearing in the form for a different event.

### Cancelling a registration

A user can cancel a ticket from the registration list. The application
asks for confirmation before removing it, helping prevent accidental
cancellation.

After confirmation, the registration is removed, the updated data is
saved, and the affected views are refreshed. The event’s available-place
count is recalculated, so the cancelled place becomes available again.

### Event management workflow

The management section provides a separate view of the complete event
catalogue, including events that may currently be hidden by catalogue
search or filters.

- **Add:** opens an empty event form. The application validates the
  entered details before creating a new event.
- **Edit:** opens the form with the selected event’s current values.
  Saving updates the existing event while retaining its identifier, so
  existing registrations remain linked to it.
- **Delete:** asks for confirmation before removing the event.
  Registrations associated with the deleted event are also removed to
  avoid leaving registrations that refer to a non-existent event.

Event capacity must be a positive whole number. When editing an event,
its capacity cannot be reduced below the number of people already
registered.

## User-centred design decisions

The application was designed around the actions a student or organiser
is likely to perform, including what happens when something goes wrong.
The goal is not only to make the main path work, but also to make the
interface predictable when users make mistakes or change their minds.

| Situation                                                                   | Application behaviour                                                                                                                   |
|-----------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------|
| A user submits an incomplete or invalid registration                        | The relevant validation feedback is displayed, and no registration is created.                                                          |
| A user opens registration for another event                                 | The form is reset and previous validation styling is cleared, so information from the previous attempt does not carry over.             |
| A user tries to register the same email for the same event again            | The duplicate is rejected and an explanatory message is displayed.                                                                      |
| An event has reached its capacity                                           | Registration is unavailable, and the submission logic checks capacity as well.                                                          |
| A registration succeeds                                                     | The registration form closes, success feedback is shown, a ticket appears, and the available-place and registration counts are updated. |
| A user chooses to cancel a ticket                                           | Confirmation is requested before the registration is removed.                                                                           |
| A user edits an event                                                       | The form is pre-filled with the current event information; cancelling the edit does not save the unsaved changes.                       |
| An organiser tries to reduce capacity below the existing registration count | The change is rejected to avoid an event having more attendees than its capacity.                                                       |
| An organiser deletes an event                                               | Confirmation is requested, and related registrations are removed with the event.                                                        |
| A search or filter produces no matches                                      | The catalogue displays an empty-state message instead of appearing broken or blank.                                                     |
| There are no registrations yet                                              | The registration section explains that tickets will appear after a successful registration.                                             |
| The page is refreshed                                                       | Saved event and registration data are restored for the same browser origin.                                                             |

These behaviours reduce accidental actions, make errors easier to
understand, and keep the catalogue, registration tickets, and management
information consistent.

## Persistence and limitations

Event and registration data are stored in the browser using
`localStorage`. The application serialises the data as JSON and restores
it when the page is opened again.

The application validates saved data before using it. If saved data is
missing or cannot be restored, the initial event catalogue can be loaded
from `data/events.json`.

Because this is a client-side application:

- Saved changes belong to the current browser and website origin.
- Data is not synchronised between different browsers or devices.
- Clearing the browser’s site data removes the saved changes.
- There is no backend, shared database, authentication system, or
  server-side access control.
- The initial `data/events.json` file is the starting catalogue;
  browser-side changes are stored separately in `localStorage`.

The management interface demonstrates event administration within the
application, but it is not a secured administrator account system.

## Testing and verification

The application was checked through functional and interface testing,
including:

- Event catalogue rendering and details.
- Search, category filtering, and sorting.
- Empty search results and empty registration states.
- Required-field and email validation.
- Duplicate-registration prevention.
- Full-capacity registration prevention.
- Successful registration and live availability updates.
- Registration cancellation and seat restoration.
- Event creation, editing, and deletion.
- Capacity validation during event editing.
- Persistence after refreshing the page.
- Desktop and mobile-sized layouts.
- Modal opening, closing, form resetting, and validation feedback.

**Final manual verification: 26 out of 26 checks passed.** Desktop and
mobile responsiveness were also checked in the browser.

## Project scope

CampusConnect is a front-end university event portal demonstrating the
use of HTML, CSS, Bootstrap, JavaScript, JSON, Fetch, and browser
storage. It is designed as a self-contained course project and can be
run locally without installing dependencies or configuring a backend.
