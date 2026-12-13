/*
 * AUT BME Web Development — Event Portal starter
 *
 * The application functionality is intentionally not implemented here.
 * Use the official homework specification to decide what to build.
 */

"use strict";
let eventID=null;
let isValid = null;
let registrations = [];
let editingEventId = null;
const STORAGE_KEY = "campus-events-state";
const CATEGORY_STYLES = {
    workshop: {
        className: "category-workshop",
        icon: "bi-code-slash"
    },
    talk: {
        className: "category-talk",
        icon: "bi-mic"
    },
    social: {
        className: "category-social",
        icon: "bi-people"
    },
    sports: {
        className: "category-sports",
        icon: "bi-trophy"
    },
    lecture: {
        className: "category-lecture",
        icon: "bi-mortarboard"
    }
};

document.addEventListener("DOMContentLoaded", initializeApp);

//Helper functions
function dateFormat(dateString) {
    //straight forward right? this takes the date string and changes it to whatever date format we want
    const date = new Date(dateString);
    return date.toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}
function availableSpaces(capacity, registrationCount) {
    return capacity - registrationCount;
}
function createsElement(tag,className = "",textContent = "") {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = textContent;
    return element;
}
function countAttendance (registrations, eventID){
    //This function counts the attendance for each event through the registration array
    return registrations.filter(registration => registration.eventId === eventID).length;
}
function showMessage(elementID,visible){
    if (visible){
        const messageElement = document.getElementById(elementID);
        messageElement.classList.remove("d-none");
    }
    else {
        const messageElement = document.getElementById(elementID);
        messageElement.classList.add("d-none");
    }
}
function updateDashboardStats(events) {
    document.getElementById("stat-events").textContent =
        events.length;

    document.getElementById("stat-categories").textContent =
        extractCategories(events).length;

    document.getElementById("stat-registrations").textContent =
        registrations.length;
}

function createCategoryBadge(category) {
    const badge = createCategoryVisual(
        "span",
        "category-badge",
        category
    );

    const label = createsElement("span", "", category);

    badge.appendChild(label);

    return badge;
}
function createCategoryBanner(category) {
    return createCategoryVisual(
        "div",
        "event-banner",
        category
    );
}
function createEventMetadata(iconClass, value) {
    const element = createsElement("p", "event-meta");

    const icon = createsElement("i", "bi " + iconClass);
    icon.setAttribute("aria-hidden", "true");

    const text = createsElement("span", "", value);

    element.appendChild(icon);
    element.appendChild(text);

    return element;
}
function generateCategoryHue(category) {
    let hash = 0;

    for (let i = 0; i < category.length; i++) {
        hash = (hash * 31 + category.charCodeAt(i)) % 360;
    }

    return hash;
}
function getCategoryStyle(category) {
    const key = category.trim().toLowerCase();

    if (Object.hasOwn(CATEGORY_STYLES, key)) {
        return CATEGORY_STYLES[key];
    }

    const hue = generateCategoryHue(key);

    return {
        className: "category-default",
        icon: "bi-calendar-event",
        backgroundColor: `hsl(${hue}, 70%, 92%)`,
        color: `hsl(${hue}, 65%, 28%)`
    };
}
function createCategoryVisual(tag, baseClass, category) {
    const style = getCategoryStyle(category);

    const element = createsElement(
        tag,
        baseClass + " " + style.className
    );

    if (style.backgroundColor) {
        element.style.backgroundColor = style.backgroundColor;
        element.style.color = style.color;
    }

    const icon = createsElement("i", "bi " + style.icon);

    icon.setAttribute("aria-hidden", "true");

    element.appendChild(icon);

    return element;
}
function getAvailabilityStatus(remaining, capacity) {
    const remainingPercentage = (remaining / capacity) * 100;

    if (remaining <= 0) {
        return {
            label: "Fully booked",
            className: "availability-full"
        };
    } else if (remainingPercentage <= 20) {
        return {
            label: "Limited availability",
            className: "availability-limited"
        };
    } else {
        return {
            label: "Available",
            className: "availability-open"
        };
    }
}
function createAvailabilityIndicator(capacity, remaining) {
    const status = getAvailabilityStatus(remaining, capacity);

    const occupied = capacity - remaining;

    const percentage = Math.min(
        100,
        Math.max(0, (occupied / capacity) * 100)
    );

    const container = createsElement(
        "div",
        "event-availability " + status.className
    );

    const header = createsElement(
        "div",
        "availability-header"
    );

    const label = createsElement(
        "span",
        "availability-label",
        status.label
    );

    const spaces = createsElement(
        "span",
        "availability-count",
        remaining + " / " + capacity + " spaces left"
    );

    const track = createsElement(
        "div",
        "availability-track"
    );

    const bar = createsElement(
        "div",
        "availability-bar"
    );

    bar.style.width = percentage + "%";

    track.setAttribute("role", "progressbar");
    track.setAttribute("aria-label", "Event occupancy");
    track.setAttribute("aria-valuemin", "0");
    track.setAttribute("aria-valuemax", "100");
    track.setAttribute("aria-valuenow", Math.round(percentage));

    const caption = createsElement(
        "span",
        "availability-caption",
        Math.round(percentage) + "% booked"
    );

    header.appendChild(label);
    header.appendChild(spaces);

    track.appendChild(bar);

    container.appendChild(header);
    container.appendChild(track);
    container.appendChild(caption);

    return container;
}

//TASK A
async function loadEvents() {
    //I am using async because it returns a promise so that await can suspend the function until promise
    // is settled without blocking the entire webpage
    //we try to load the events first because the file may not exist or cause any errors
    //new error and write the message we want to be displayed because we cannot load HTML errors
    try {
        const response = await fetch ("data/events.json");
        if (!response.ok) {
            throw new Error("Could not load events.");
        }

        const events = await response.json();
        console.log("Events loaded", events);
        return events;
    }catch(error){
        console.error(error);
    }

}
function showDetails(event) {
    const modalElement = document.getElementById("modal");
    const modal = bootstrap.Modal.getOrCreateInstance(modalElement);
    const modalBody = modalElement.querySelector(".modal-body");

    modalBody.textContent = "";

    const content = createsElement("div", "details-content");
    const category = createCategoryBadge(event.category);
    const title = createsElement("h4", "details-event-title", event.title);
    const descriptionSection = createsElement("div", "details-description-section");
    const descriptionLabel = createsElement("div", "details-section-label", "ABOUT THIS EVENT");
    const description = createsElement("p", "details-description", event.description);
    const information = createsElement("div", "details-information");
    const date = createEventMetadata("bi-calendar-event", dateFormat(event.date));
    const location = createEventMetadata("bi-geo-alt", event.location || "Location not specified");
    const capacity = createEventMetadata("bi-people", event.capacity + " participants");
    descriptionSection.appendChild(descriptionLabel);
    descriptionSection.appendChild(description);
    information.appendChild(date);
    information.appendChild(location);
    information.appendChild(capacity);
    content.appendChild(category);
    content.appendChild(title);
    content.appendChild(descriptionSection);
    content.appendChild(information);
    modalBody.appendChild(content);
    modal.show();
}
function renderEvents(events) {
    const container = document.getElementById("event-list");
    container.textContent = "";

    const message = document.getElementById("events-message");
    message.textContent = events.length === 1 ? "1 event found" : events.length + " events found";

    if (events.length === 0) {
        const emptyState = createsElement("div", "col-12");
        const message = createsElement("div", "border rounded-3 bg-light text-center p-5");
        const heading = createsElement("h5", "text-secondary mb-2", "No events found");
        const description = createsElement("p", "text-muted mb-0", "Try adjusting your search or category filter.");

        message.appendChild(heading);
        message.appendChild(description);
        emptyState.appendChild(message);
        container.appendChild(emptyState);

        return;
    }

    events.forEach(event => {
        const column = createsElement("div", "col-12 col-md-6 col-lg-4");

        const card = createsElement("div", "card h-100 event-card");

        const body = createsElement("div", "card-body");

        const title = createsElement("h5", "card-title", event.title);

        const description = createsElement("p", "card-text", event.description);

        const category = createCategoryBadge(event.category);

        const date = createEventMetadata("bi-calendar-event", dateFormat(event.date));

        const location = createEventMetadata("bi-geo-alt", event.location);

        const capacityRow = createsElement("div", "d-flex justify-content-between align-items-center");
        const remaining = availableSpaces(
            event.capacity,
            countAttendance(registrations, event.id)
        );

        const availability = createAvailabilityIndicator(
            event.capacity,
            remaining
        );

        const divider = createsElement("hr", "my-2");

        const buttonRow = createsElement("div", "my-3 d-flex gap-2 justify-content-between");
        const detailsButton = createsElement("button", "btn flex-fill btn-outline-primary","Details");
        const registrationButton = createsElement("button", "btn flex-fill btn-primary", "Register");
        if(availableSpaces(event.capacity, countAttendance(registrations,event.id)) <= 0){
            registrationButton.disabled = true;
            registrationButton.textContent="Fully Booked";
        }
        else {
            registrationButton.disabled = false;
        }

        detailsButton.addEventListener("click", () => showDetails(event));
        registrationButton.addEventListener("click", () => {
            showMessage("successful-registration-message", false);
            showMessage("error-message", false);
            const form = document.getElementById("register-form");
            form.reset();
            registerButton(event)
        });
        const banner = createCategoryBanner(event.category);

        body.appendChild(category);
        body.appendChild(title);
        body.appendChild(description);
        body.appendChild(date);
        body.appendChild(location);
        body.appendChild(availability);
        body.appendChild(divider);
        body.appendChild(capacityRow);
        buttonRow.appendChild(detailsButton);
        buttonRow.appendChild(registrationButton);
        body.appendChild(buttonRow);
        card.appendChild(banner);
        card.appendChild(body);
        column.appendChild(card);
        container.appendChild(column);
    });
}

//TASK B
function extractCategories(events){
    //we map the categories we have from the file
    //then we make a set to remove the duplicates
    //then change them back to array so we can easily access them + i am not good with handling sets
    return [...new Set(events.map(event => event.category))];
}
function fillCategories(categories){
    //function to dynamically populate the dropdown according to the categories we have
    const selectElement = document.getElementById('select-category');
    categories.forEach(category => {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        selectElement.appendChild(option);
    })
}
function refreshCategories(events) {
    const dropdown = document.getElementById("select-category");
    const previousSelection = dropdown.value;
    dropdown.textContent = "";
    const defaultOption = document.createElement("option");
    defaultOption.value = "all-categories";
    defaultOption.textContent = "All categories";
    dropdown.appendChild(defaultOption);
    const categories = extractCategories(events);
    fillCategories(categories);
    if (categories.includes(previousSelection)) {
        dropdown.value = previousSelection;
    }
    else {
        dropdown.value = "all-categories";
    }
}
function searchEvents(events, searchInput) {
    const loweredSearch = searchInput.toLowerCase().trim();
    return events.filter(event =>
        event.title.toLowerCase().includes(loweredSearch) ||
        event.description.toLowerCase().includes(loweredSearch) ||
        (event.location || "").toLowerCase().includes(loweredSearch)
    );
}
function filterEvents(events, dropdownInput){
    if(dropdownInput === "all-categories"){
        return events;
    }
    return events.filter(event => event.category === dropdownInput);
}
function sortEvents(events, dropdownInput){
    const sorted = [...events];

    switch (dropdownInput) {
        case "Date":
            return sorted.sort(
                (a, b) => new Date(a.date) - new Date(b.date)
            );

        case "Title":
            return sorted.sort(
                (a, b) => a.title.localeCompare(b.title)
            );

        case "Free-spaces":
            return sorted.sort(
                (a, b) => {
                    const remainingA = availableSpaces(a.capacity, countAttendance(registrations, a.id));
                    const remainingB = availableSpaces(b.capacity, countAttendance(registrations, b.id));

                    return remainingB-remainingA;
                }
            );

        default:
            return sorted;
    }
}
function fullSearchSortFilter(events){
    const searchInput = document.getElementById("search-input").value;
    const filterInput = document.getElementById("select-category").value;
    const sortInput = document.getElementById("sort").value;

    const searchEvents1=searchEvents(events, searchInput);
    const filterEvents2=filterEvents(searchEvents1, filterInput);
    const sortEvents3=sortEvents(filterEvents2,sortInput);

    renderEvents(sortEvents3);
}

//Task C
function validateForm(nameInput,emailInput,checkboxInput){
    //the function used to validate the registration form to check if the name is not full spaces
    // or if the email is not valid or if the checkbox is not checked
    // if everything is valid it returns true, if not then false
    const name=nameInput.value.trim().toLowerCase();
    const check=checkboxInput.checked;
    isValid=true;
    if (name===""){
        nameInput.classList.add("is-invalid");
        isValid = false;
    }
    else {
        nameInput.classList.remove("is-invalid");
    }

    if(!emailInput.checkValidity()){
        emailInput.classList.add("is-invalid");
        isValid = false;
    }
    else{
        emailInput.classList.remove("is-invalid");
    }
    if (!check){
        checkboxInput.classList.add("is-invalid");
        isValid = false;
    }
    else {
        checkboxInput.classList.remove("is-invalid");
    }

    return isValid;
}
function checkDuplicates(registrations, email, eventID){
    //checks for duplicate registrations for the same email and the event id
    email = email.toLowerCase();
    return (registrations.some(registration => registration.email === email
        && registration.eventId === eventID));
}
function registerButton(event){
    const modalElement = document.getElementById("register-modal");
    const modal = new bootstrap.Modal(modalElement);
    const modalHeading = document.getElementById("register-title");
    modalHeading.textContent=event.title;
    eventID=event.id;
    const form = document.getElementById("register-form");
    form.reset();
    form.querySelectorAll(".is-invalid, .is-valid").forEach(input => {
        input.classList.remove("is-invalid", "is-valid");
    });
    modal.show();
}

//Task D
function cancelRegistration(registrations, registrationId) {
    return registrations.filter(registration => registration.registrationId !== registrationId);
}
function renderRegistrations(registrationList, events) {
    const container = document.getElementById("registration-list");
    container.textContent = "";
    if (registrationList.length === 0) {
        const emptyState = createsElement("div","border rounded-3 bg-light text-center p-5");
        const heading = createsElement("h5","text-secondary mb-2", "No registrations yet");
        const message = createsElement("p","text-muted mb-0","Your event tickets will appear here once you register for an event.");
        emptyState.appendChild(heading);
        emptyState.appendChild(message);
        container.appendChild(emptyState);
        return;
    }
    const row = createsElement("div", "row g-3");

    registrationList.forEach(registration => {
        const foundEvent = events.find(e => e.id === registration.eventId);
        if (foundEvent === undefined) {
            return;
        }
        // Ticket container
        const column = createsElement("div", "col-12 col-md-6");
        const card = createsElement("div","card shadow-sm registration-ticket");

        // Ticket header
        const header = createsElement("div", "ticket-header");
        const category = createsElement("div", "ticket-category", foundEvent.category);
        const title = createsElement("h5", "ticket-title", foundEvent.title);
        const date = createEventMetadata("bi-calendar-event", dateFormat(foundEvent.date));
        const location = createEventMetadata("bi-geo-alt", foundEvent.location);

        header.appendChild(category);
        header.appendChild(title);
        header.appendChild(date);
        header.appendChild(location);

        // Ticket body
        const body = createsElement("div", "card-body");
        const attendeeLabel = createsElement("div", "ticket-attendee-label mb-1", "ATTENDEE");
        const name = createsElement("div", "ticket-attendee-name text-break", registration.name);
        const email = createsElement("div", "ticket-email", registration.email);
        const separator = createsElement("hr", "ticket-divider");

        // Ticket footer
        const footer = createsElement("div", "d-flex justify-content-between align-items-center flex-wrap gap-2");
        const status = createsElement("span", "ticket-status", "Registered");
        const cancelButton = createsElement("button", "btn btn-outline-danger ticket-cancel-btn", "Cancel registration");
        cancelButton.type = "button";
        cancelButton.addEventListener("click", () => {
            const confirmed = confirm("Are you sure you want to cancel this registration?");
            if (!confirmed) {
                return;
            }
            registrations = cancelRegistration(registrations, registration.registrationId);
            saveData(events);
            renderRegistrations(registrations, events);
            fullSearchSortFilter(events);
            renderManagement(events);
            updateDashboardStats(events);
        });

        footer.appendChild(status);
        footer.appendChild(cancelButton);

        body.appendChild(attendeeLabel);
        body.appendChild(name);
        body.appendChild(email);
        body.appendChild(separator);
        body.appendChild(footer);

        card.appendChild(header);
        card.appendChild(body);

        column.appendChild(card);
        row.appendChild(column);
    });

    container.appendChild(row);
}

//Task E
function validateEventForm() {
    let isValid = true;

    const title = document.getElementById("event-title");
    const category = document.getElementById("event-category");
    const capacity = document.getElementById("event-capacity");
    const date = document.getElementById("event-date");
    const location = document.getElementById("event-location");
    const description = document.getElementById("event-description");

    const textInputs = [title, category, location, description];

    textInputs.forEach(input => {
        if (input.value.trim() === "") {
            input.classList.add("is-invalid");
            isValid = false;
        }
        else {
            input.classList.remove("is-invalid");
        }
    });

    // Validate date and time
    if (!date.checkValidity()) {
        date.classList.add("is-invalid");
        isValid = false;
    }
    else {
        date.classList.remove("is-invalid");
    }

    // Validate capacity
    const capacityValue = Number(capacity.value);
    const capacityFeedback = capacity.nextElementSibling;

    const attendance = editingEventId === null
        ? 0
        : countAttendance(registrations, editingEventId);

    if (!capacity.checkValidity() ||
        !Number.isInteger(capacityValue) ||
        capacityValue <= 0) {
        capacity.classList.add("is-invalid");
        capacityFeedback.textContent = "Please enter a positive whole number.";

        isValid = false;
    }
    else if (capacityValue < attendance) {
        capacity.classList.add("is-invalid");
        capacityFeedback.textContent = "Capacity cannot be less than " + attendance + " existing registrations.";

        isValid = false;
    }
    else {
        capacity.classList.remove("is-invalid");
    }
    return isValid;
}
function deleteManagedEvent(eventId, events) {
    const index = events.findIndex(e => e.id === eventId);
    if (index === -1) {
        return;
    }

    const confirmed = confirm("Are you sure you want to delete this event? "+"All associated registrations will also be removed.");
    if (!confirmed) {
        return;
    }

    // Remove the event
    events.splice(index, 1);
    // Remove associated registrations
    registrations = registrations.filter(
        registration => registration.eventId !== eventId
    );

    refreshAfterEventChange(events);
}
function refreshAfterEventChange(events) {
    saveData(events);
    refreshCategories(events);
    fullSearchSortFilter(events);
    renderRegistrations(registrations, events);
    renderManagement(events);
    updateDashboardStats(events);
}
function renderManagement(events) {
    const container = document.getElementById("manage-event-list");
    container.textContent = "";

    if (events.length === 0) {
        const row = createsElement("tr", "management-empty-row");
        const message = createsElement(
            "td",
            "management-empty-message text-center",
            "No events available. Click Add event to create one."
        );

        message.colSpan = 6;
        row.appendChild(message);
        container.appendChild(row);
        return;
    }

    events.forEach(event => {
        const row = createsElement("tr", "management-row");

        const title = createsElement(
            "td",
            "management-title fw-semibold",
            event.title
        );

        const category = createsElement("td", "management-category");
        const categoryBadge = createCategoryBadge(event.category);
        category.appendChild(categoryBadge);

        const date = createsElement(
            "td",
            "management-date",
            dateFormat(event.date)
        );

        const capacity = createsElement(
            "td",
            "management-capacity",
            String(event.capacity)
        );

        const attendance = createsElement(
            "td",
            "management-attendance",
            String(countAttendance(registrations, event.id))
        );

        const actions = createsElement("td", "management-actions");

        const buttonGroup = createsElement(
            "div",
            "d-flex gap-2 management-button-group"
        );

        const editButton = createsElement(
            "button",
            "btn btn-outline-primary btn-sm management-edit-btn",
            "Edit"
        );

        const deleteButton = createsElement(
            "button",
            "btn btn-outline-danger btn-sm management-delete-btn",
            "Delete"
        );

        editButton.type = "button";
        deleteButton.type = "button";

        editButton.addEventListener("click", () => {
            openEventModal(event);
        });

        deleteButton.addEventListener("click", () => {
            deleteManagedEvent(event.id, events);
        });

        buttonGroup.appendChild(editButton);
        buttonGroup.appendChild(deleteButton);
        actions.appendChild(buttonGroup);

        row.appendChild(title);
        row.appendChild(category);
        row.appendChild(date);
        row.appendChild(capacity);
        row.appendChild(attendance);
        row.appendChild(actions);

        container.appendChild(row);
    });
}
function openEventModal(event = null) {
    const modalElement = document.getElementById("event-management-modal");
    const modal = bootstrap.Modal.getOrCreateInstance(modalElement);

    const form = document.getElementById("event-management-form");
    const modalTitle = document.getElementById("event-modal-title");

    form.reset();

    form.querySelectorAll(".is-invalid").forEach(input => {
        input.classList.remove("is-invalid");
    });

    if (event === null) {
        editingEventId = null;
        modalTitle.textContent = "Add event";
    }
    else {
        editingEventId = event.id;
        modalTitle.textContent = "Edit event";

        document.getElementById("event-title").value = event.title;
        document.getElementById("event-category").value = event.category;
        document.getElementById("event-capacity").value = event.capacity;
        document.getElementById("event-date").value = event.date.slice(0, 16);
        document.getElementById("event-location").value = event.location || "";
        document.getElementById("event-description").value = event.description;
    }

    modal.show();
}
function saveManagedEvent(events) {
    if (!validateEventForm()) {
        return;
    }

    const eventData = {
        title: document.getElementById("event-title").value.trim(),
        category: document.getElementById("event-category").value.trim(),
        capacity: Number(document.getElementById("event-capacity").value),
        date: document.getElementById("event-date").value,
        location: document.getElementById("event-location").value.trim(),
        description: document.getElementById("event-description").value.trim()
    };

    if (editingEventId === null) {
        // Add a new event
        const newEvent = {
            id: crypto.randomUUID(),
            ...eventData
        };
        events.push(newEvent);
    }
    else {
        // Edit an existing event
        const foundEvent = events.find(e => e.id === editingEventId);
        if (foundEvent === undefined) {
            return;
        }
        Object.assign(foundEvent, eventData);
    }

    // Close the modal
    const modalElement = document.getElementById("event-management-modal");
    const modal = bootstrap.Modal.getInstance(modalElement);
    modal.hide();

    document.getElementById("event-management-form").reset();
    editingEventId = null;
    refreshAfterEventChange(events);
}

//Task F
function saveData(events) {
    const data = {
        events: events,
        registrations: registrations
    };
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
    catch (error) {
        console.error("Could not save application data:", error);
        alert("Your changes could not be saved permanently.");
    }
}
async function restoreData() {
    try {
        const savedData = localStorage.getItem(STORAGE_KEY);
        if (savedData !== null) {
            const data = JSON.parse(savedData);
            if (isValidSavedData(data)) {
                registrations = data.registrations;
                return data.events;
            }
        }
    }
    catch (error) {
        console.error("Could not restore saved data:", error);
    }
    // Fall back to the original JSON data
    registrations = [];
    return await loadEvents();
}
function isValidSavedData(data) {
    if (!data ||
        !Array.isArray(data.events) ||
        !Array.isArray(data.registrations)) {
        return false;
    }

    const validEvents = data.events.every(event =>
        event &&
        typeof event.id === "string" &&
        typeof event.title === "string" &&
        typeof event.category === "string" &&
        typeof event.description === "string" &&
        typeof event.date === "string" &&
        typeof event.location === "string" &&
        event.location.trim() !== "" &&
        !isNaN(new Date(event.date).getTime()) &&
        Number.isInteger(event.capacity) &&
        event.capacity > 0
    );

    const validRegistrations = data.registrations.every(registration =>
        registration &&
        typeof registration.registrationId === "string" &&
        typeof registration.name === "string" &&
        typeof registration.email === "string" &&
        data.events.some(event =>
            event && event.id === registration.eventId
        )
    );

    return validEvents && validRegistrations;
}


async function initializeApp() {

    const events = await restoreData();
    renderEvents(events)
    renderRegistrations(registrations, events);
    renderManagement(events);
    updateDashboardStats(events);
    const categories = extractCategories(events)
    fillCategories(categories)

    const input= document.getElementById("search-input");
    input.addEventListener("input", () => {
        fullSearchSortFilter(events);
    })

    const dropdown = document.getElementById("select-category");
    dropdown.addEventListener("change", () => {
        fullSearchSortFilter(events);
    });

    const sorting = document.getElementById("sort");
    sorting.addEventListener("change", () => {
        fullSearchSortFilter(events);
    });

    const form = document.getElementById("register-form");
    form.addEventListener("submit", event => {
        event.preventDefault();
        const nameInput = document.getElementById("contact-name");
        const emailInput = document.getElementById("contact-email");
        const checkInput = document.getElementById("terms");

        if (validateForm(nameInput, emailInput, checkInput)){
            if( !checkDuplicates(registrations,emailInput.value,eventID) ){
                const found = events.find(e=>e.id === eventID);
                if(found !== undefined){
                    if(availableSpaces(found.capacity,countAttendance(registrations,eventID)) >0){
                        const uniqueId = crypto.randomUUID();
                        const person={
                            registrationId:uniqueId,
                            name:nameInput.value.trim().toLowerCase(),
                            email:emailInput.value.toLowerCase(),
                            eventId:eventID
                        }
                        registrations.push(person);
                        saveData(events);
                        console.log(registrations);
                        fullSearchSortFilter(events);
                        renderRegistrations(registrations, events);
                        renderManagement(events);
                        const modalElement = document.getElementById("register-modal");
                        const modalInstance = bootstrap.Modal.getInstance(modalElement);
                        modalInstance.hide();
                        form.reset();
                        showMessage("successful-registration-message",true);
                        showMessage("error-message", false);
                        updateDashboardStats(events);

                    }
                }
            }
            else {
                showMessage("error-message", true);
            }
        }
    })

    const addEventButton = document.getElementById("add-event-button");
    addEventButton.addEventListener("click", () => {
        openEventModal();
    });


    const managementForm = document.getElementById("event-management-form");
    managementForm.addEventListener("submit", event => {
        event.preventDefault();
        saveManagedEvent(events);
    });
}

