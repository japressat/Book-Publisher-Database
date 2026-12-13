const STATUSES = [
   
    "In Progress",
   
    "Submitted",
   
    "Editing",
   
    "Copyediting",
   
    "Proofreading",
   
    "Ready for Publication",
   
    "Published"

];


const authorSelect = document.getElementById("author-select");

const editorSelect = document.getElementById("editor-select");


let catalogBooks = [];


let authorRequest = 0;

let editorRequest = 0;

let catalogRequest = 0;



function createElement(tag, className = "", text = "") {

    const element = document.createElement(tag);

    
    if (className) {
   
        element.className = className;
    }

    element.textContent = text;

    return element;

}


function statusClass(status) {

    return "status-" + status.toLowerCase().replaceAll(" ", "-");

}


function dateValue(value) {

    return value ? String(value).slice(0, 10) : "";

}


function formatDate(value) {

    if (!value) {
    
        return "Not scheduled";
    
    }

    const date = new Date(dateValue(value) + "T00:00:00");

    return date.toLocaleDateString("en-US", {
    
        year: "numeric",
    
        month: "long",
    
        day: "numeric"
    
    });

}


function today() {

    const date = new Date();

    const year = date.getFullYear();

    const month = String(date.getMonth() + 1).padStart(2, "0");

    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

}


function showMessage(text, type = "success") {

    const message = document.getElementById("message");

    message.textContent = text;

    message.className = type;

    message.hidden = false;

    message.scrollIntoView({
    
        behavior: "smooth",
    
        block: "nearest"
    
    });

}


function clearMessage() {

    document.getElementById("message").hidden = true;

}


function showEmpty(container, text) {

    container.replaceChildren(
    
        createElement("p", "empty-state", text)
    
    );

}


function addDetail(container, label, value) {

    const paragraph = createElement("p");

    const heading = createElement("strong", "", label + ": ");

    paragraph.append(
    
        heading,
    
        document.createTextNode(value ?? "Not available")
    
    );

    container.appendChild(paragraph);

}


function addOption(select, value, text) {

    const option = createElement("option", "", text);

    option.value = value;

    select.appendChild(option);

}


function addField(container, labelText, input) {

    const label = createElement("label", "", labelText);

    label.appendChild(input);

    container.appendChild(label);

}


async function apiRequest(url, method = "GET", body = null) {

    const options = {
    
        method: method
    
    };

    if (body !== null) {

        options.headers = {
    
            "Content-Type": "application/json"
    
        };

        options.body = JSON.stringify(body);

    }

    const response = await fetch(url, options);

    const data = await response.json().catch(() => null);

    if (!response.ok) {

        throw new Error(
    
            data?.message ||
    
            data?.detail ||
    
            `Request failed (${response.status}).`
    
        );

    }

    return data;

}


document.querySelectorAll(".nav-button").forEach(button => {

    button.addEventListener("click", () => {

        const page = button.dataset.page;

        clearMessage();

        document.querySelectorAll(".page").forEach(section => {

            section.hidden = true;

        });

        document.querySelectorAll(".nav-button").forEach(nav => {

            nav.classList.remove("active");

        });

        document.getElementById(page + "-page").hidden = false;

        button.classList.add("active");

        if (page === "author") {

            loadAuthorDashboard();

        } else if (page === "editor") {

            loadEditorDashboard();

        } else if (page === "catalog") {

            loadCatalog();

        }

    });

});


async function loadAuthors() {

    try {

        const authors = await apiRequest("/api/authors");

        authorSelect.replaceChildren();

        addOption(authorSelect, "", "Choose an author");

        authors.forEach(author => {

            addOption(
                authorSelect,
                author.AuthorID,
                author.FirstName + " " + author.LastName
            );

        });

    } catch (error) {

        showMessage(error.message, "error");

    }

}


async function loadEditors() {

    try {

        const editors = await apiRequest("/api/editors");

        editorSelect.replaceChildren();

        addOption(editorSelect, "", "Choose an editor");

        editors.forEach(editor => {

            addOption(
            
                editorSelect,
            
                editor.EditorID,
            
                editor.FirstName + " " + editor.LastName
            
            );

        });

    } catch (error) {

        showMessage(error.message, "error");

    }

}


function createBookCard(book) {

    const card = createElement(
    
        "article",
    
        "book-card " + statusClass(book.Status)
    
    );

    const title = createElement("h4", "", book.Title);

    const badge = createElement(
    
        "span",
    
        "status-badge " + statusClass(book.Status),
    
        book.Status
    
    );

    card.append(title, badge);

    addDetail(card, "Genre", book.Genre);

    addDetail(
    
        card,
    
        "Goal Publication Date",
    
        formatDate(book.GoalPublicationDate)
    
    );

    addDetail(
    
        card,
    
        "Publication Date",
    
        book.PublicationDate
    
            ? formatDate(book.PublicationDate)
    
            : "Not yet published"
   
        );

    return card;

}


authorSelect.addEventListener("change", () => {

    clearMessage();

    loadAuthorDashboard();

});


async function loadAuthorDashboard() {

    const authorId = authorSelect.value;

    const requestId = ++authorRequest;

    const booksContainer = document.getElementById("author-books");

    const checkinsContainer = document.getElementById("author-checkins");

    if (!authorId) {

        showEmpty(booksContainer, "Select an author to view their books.");

        showEmpty(checkinsContainer, "Select an author to view their check-ins.");

        return;

    }

    showEmpty(booksContainer, "Loading books...");

    showEmpty(checkinsContainer, "Loading check-ins...");

    try {

        const [books, checkins] = await Promise.all([

            apiRequest(`/api/authors/${authorId}/books`),

            apiRequest(`/api/authors/${authorId}/checkins`)

        ]);

        if (requestId !== authorRequest) {
            return;
        }

        renderAuthorBooks(books);

        renderAuthorCheckins(checkins);

    } catch (error) {

        if (requestId !== authorRequest) {
            return;
        }

        showEmpty(booksContainer, "Unable to load books.");

        showEmpty(checkinsContainer, "Unable to load check-ins.");

        showMessage(error.message, "error");

    }

}


function renderAuthorBooks(books) {

    const container = document.getElementById("author-books");

    container.replaceChildren();

    if (books.length === 0) {

        showEmpty(container, "No books found for this author.");

        return;

    }

    const scheduled = books.filter(book => book.GoalPublicationDate);

    const unscheduled = books.filter(book => !book.GoalPublicationDate);

    if (scheduled.length > 0) {

        container.appendChild(
          
            createElement("h4", "section-heading", "Scheduled Books")
        
        );

        const grid = createElement("div", "book-grid");

        scheduled.forEach(book => {

            grid.appendChild(createBookCard(book));

        });

        container.appendChild(grid);

    }

    if (unscheduled.length > 0) {

        container.appendChild(
        
            createElement("h4", "section-heading", "Not Yet Scheduled")
        
        );

        const grid = createElement("div", "book-grid");

        unscheduled.forEach(book => {

            grid.appendChild(createBookCard(book));

        });

        container.appendChild(grid);

    }

}


function renderAuthorCheckins(checkins) {

    const container = document.getElementById("author-checkins");

    container.replaceChildren();

    if (checkins.length === 0) {

        showEmpty(container, "No upcoming check-ins.");

        return;

    }

    checkins.forEach(checkin => {

        const card = createElement("article", "checkin-card");

        card.appendChild(
        
            createElement("h4", "", checkin.Title)
        
        );

        addDetail(card, "Date", formatDate(checkin.CheckinDate));

        addDetail(card, "Purpose", checkin.Purpose);

        addDetail(
        
            card,
        
            "Editor",
        
            checkin.EditorFirstName + " " + checkin.EditorLastName
        
        );

        container.appendChild(card);

    });

}


editorSelect.addEventListener("change", () => {

    clearMessage();

    loadEditorDashboard();

});


async function loadEditorDashboard() {

    const editorId = editorSelect.value;

    const requestId = ++editorRequest;

    const booksContainer = document.getElementById("editor-books");

    const checkinsContainer = document.getElementById("editor-checkins");

    updateCheckinBookOptions([]);

    if (!editorId) {

        showEmpty(booksContainer, "Select an editor to view assigned books.");

        showEmpty(checkinsContainer, "Select an editor to view check-ins.");

        return;

    }

    showEmpty(booksContainer, "Loading assigned books...");

    showEmpty(checkinsContainer, "Loading check-ins...");

    try {

        const [books, checkins] = await Promise.all([

            apiRequest(`/api/editors/${editorId}/books`),

            apiRequest(`/api/editors/${editorId}/checkins`)

        ]);

        if (requestId !== editorRequest) {
            return;
        }

        renderEditorBooks(books, editorId);

        updateCheckinBookOptions(books);

        renderEditorCheckins(checkins, editorId);

    } catch (error) {

        if (requestId !== editorRequest) {
            return;
        }

        showEmpty(booksContainer, "Unable to load assigned books.");

        showEmpty(checkinsContainer, "Unable to load check-ins.");

        showMessage(error.message, "error");

    }

}


function renderEditorBooks(books, editorId) {

    const container = document.getElementById("editor-books");

    container.replaceChildren();

    if (books.length === 0) {

        showEmpty(container, "No books assigned to this editor.");

        return;

    }

    const grid = createElement("div", "book-grid");

    books.forEach(book => {

        const card = createBookCard(book);

        const controls = createElement("div", "editor-controls");

        // Update publication status

        const statusSelect = createElement("select");

        STATUSES.forEach(status => {

            addOption(statusSelect, status, status);

        });

        statusSelect.value = book.Status;

        addField(controls, "Publication Status", statusSelect);

        const statusButton = createElement(
        
            "button",
        
            "primary-button",
        
            "Update Status"
        
        );

        statusButton.type = "button";

        statusButton.addEventListener("click", () => {

            updateBookStatus(
            
                book.BookID,
            
                editorId,
            
                statusSelect.value,
            
                statusButton
            
            );

        });

        controls.appendChild(statusButton);


        const goalInput = createElement("input");

        goalInput.type = "date";

        goalInput.value = dateValue(book.GoalPublicationDate);

        addField(controls, "Goal Publication Date", goalInput);

        const goalButton = createElement(
        
            "button",
        
            "primary-button",
        
            "Update Goal Date"
        
        );

        goalButton.type = "button";

        goalButton.addEventListener("click", () => {

            updateGoalDate(
            
                book.BookID,
            
                editorId,
            
                goalInput.value,
            
                goalButton
            
            );

        });

        controls.appendChild(goalButton);

        card.appendChild(controls);

        grid.appendChild(card);

    });

    container.appendChild(grid);

}


async function performUpdate(button, url, method, body, message) {

    button.disabled = true;

    clearMessage();

    try {

        await apiRequest(url, method, body);

        showMessage(message);

        await loadEditorDashboard();

        return true;

    } catch (error) {

        showMessage(error.message, "error");

        return false;

    } finally {

        button.disabled = false;

    }

}


async function updateBookStatus(bookId, editorId, status, button) {

    await performUpdate(

        button,

        `/api/books/${bookId}/status?editorId=${editorId}`,

        "PATCH",

        { status: status },

        "Book status updated successfully."

    );

}


async function updateGoalDate(bookId, editorId, goalDate, button) {

    if (!goalDate) {

        showMessage("Please select a goal publication date.", "error");

        return;

    }

    await performUpdate(

        button,

        `/api/books/${bookId}/goal-date?editorId=${editorId}`,

        "PATCH",

        { goalPublicationDate: goalDate },

        "Goal publication date updated successfully."

    );

}


function updateCheckinBookOptions(books) {

    const select = document.getElementById("checkin-book");

    const form = document.getElementById("checkin-form");

    const button = form.querySelector("button[type='submit']");

    select.replaceChildren();

    addOption(select, "", "Choose a book");

    const inProgressBooks = books.filter(
   
        book => book.Status === "In Progress"
   
    );

    inProgressBooks.forEach(book => {

        addOption(select, book.BookID, book.Title);

    });

    select.disabled = inProgressBooks.length === 0;

    button.disabled = inProgressBooks.length === 0;

}


document.getElementById("checkin-form").addEventListener(

    "submit",

    async event => {

        event.preventDefault();

        const editorId = editorSelect.value;

        const bookId = document.getElementById("checkin-book").value;

        const checkinDate = document.getElementById("checkin-date").value;

        const purpose = document.getElementById("checkin-purpose").value.trim();

        const button = event.currentTarget.querySelector(
            "button[type='submit']"
        );

        if (!editorId || !bookId || !checkinDate || !purpose) {

            showMessage("Please complete all required fields.", "error");

            return;

        }

        if (checkinDate < today()) {

            showMessage("Check-in dates cannot be in the past.", "error");

            return;

        }

        const success = await performUpdate(

            button,

            `/api/checkins?bookId=${bookId}&editorId=${editorId}`,

            "POST",

            {
                checkinDate: checkinDate,
                purpose: purpose
            },

            "Check-in scheduled successfully."

        );

        if (success) {

            document.getElementById("checkin-date").value = "";

            document.getElementById("checkin-purpose").value = "";

        }

        button.disabled =
        
            document.getElementById("checkin-book").disabled;

    }

);


function isCompleted(checkin) {

    return checkin.Completed === true ||
           checkin.Completed === 1 ||
           checkin.Completed === "1";

}


function renderEditorCheckins(checkins, editorId) {

    const container = document.getElementById("editor-checkins");

    container.replaceChildren();

    if (checkins.length === 0) {

        showEmpty(container, "No check-ins found.");

        return;

    }

    const pending = checkins.filter(checkin => !isCompleted(checkin));

    const completed = checkins.filter(checkin => isCompleted(checkin));

    container.appendChild(
    
        createElement("h4", "section-heading", "Pending Check-ins")
    
    );

    if (pending.length === 0) {

        container.appendChild(
    
            createElement("p", "empty-state", "No pending check-ins.")
    
        );

    }

    pending.forEach(checkin => {

        container.appendChild(
            createEditorCheckinCard(checkin, editorId)
     
        );

    });

    container.appendChild(
    
        createElement("h4", "section-heading", "Completed Check-ins")
    
    );

    if (completed.length === 0) {

        container.appendChild(
        
            createElement("p", "empty-state", "No completed check-ins.")
        
        );

    }

    completed.forEach(checkin => {

        container.appendChild(
        
            createEditorCheckinCard(checkin, editorId)
        
       
        );

    });

}


function createEditorCheckinCard(checkin, editorId) {

    const completed = isCompleted(checkin);

    const card = createElement(
    
        "article",
    
        completed ? "checkin-card completed" : "checkin-card"
    
    
    );

    card.appendChild(
    
        createElement("h4", "", checkin.Title)
    
    );

    addDetail(card, "Date", formatDate(checkin.CheckinDate));

    addDetail(card, "Purpose", checkin.Purpose);

    addDetail(
        card,
    
        "Scheduled By",
    
        checkin.EditorFirstName + " " + checkin.EditorLastName
    
    );

    addDetail(
    
        card,
    
        "Status",
    
        completed ? "Completed" : "Pending"
    
    );

    addDetail(card, "Notes", checkin.Notes || "No notes");

    if (!completed && Number(checkin.EditorID) === Number(editorId)) {

        const controls = createElement("div", "editor-controls");

        const dateInput = createElement("input");

        dateInput.type = "date";

        dateInput.min = today();

        dateInput.value = dateValue(checkin.CheckinDate);

        addField(controls, "Reschedule Date", dateInput);

        const rescheduleButton = createElement(
        
            "button",
        
            "",
        
            "Reschedule Check-in"
        
        );

        rescheduleButton.type = "button";

        rescheduleButton.addEventListener("click", () => {

            rescheduleCheckin(
            
                checkin.CheckinID,
            
                editorId,
            
                dateInput.value,
            
                rescheduleButton
           
            );

        });

        controls.appendChild(rescheduleButton);

        const notesInput = createElement("textarea");

        notesInput.placeholder = "Enter check-in notes (optional)";

        addField(controls, "Completion Notes", notesInput);

        const completeButton = createElement(
           
            "button",
           
            "primary-button",
           
            "Mark as Completed"
        
        );

        completeButton.type = "button";

        completeButton.addEventListener("click", () => {

            completeCheckin(
            
                checkin.CheckinID,
            
                editorId,
            
                notesInput.value.trim(),
            
                completeButton
            );

        });

        controls.appendChild(completeButton);

        card.appendChild(controls);

    } else if (!completed) {

        card.appendChild(
            createElement(
                "p",
            
                "",
            
                "Only the scheduling editor can modify this check-in."
            )
        );

    }

    return card;

}




async function rescheduleCheckin(checkinId, editorId, date, button) {

    if (!date || date < today()) {

        showMessage("Please select a valid current or future date.", "error");

        return;

    }

    await performUpdate(

        button,

        `/api/checkins/${checkinId}/reschedule?editorId=${editorId}`,

        "PATCH",

        { checkinDate: date },

        "Check-in rescheduled successfully."

    );

}


async function completeCheckin(checkinId, editorId, notes, button) {

    await performUpdate(

        button,

        `/api/checkins/${checkinId}/complete?editorId=${editorId}`,

        "PATCH",

        { notes: notes },

        "Check-in completed successfully."

    );

}


async function loadCatalog() {

    const search = document.getElementById("book-search").value.trim();

    const container = document.getElementById("catalog-books");

    const requestId = ++catalogRequest;

    catalogBooks = [];

    document.getElementById("catalog-result-count").textContent = "";

    document.getElementById("catalog-statistics").replaceChildren();

    showEmpty(container, "Loading book catalog...");

    try {

        const [books, statistics] = await Promise.all([

            apiRequest(
            
                `/api/catalog?search=${encodeURIComponent(search)}`
            
            ),

            apiRequest("/api/catalog/status-counts")

        ]);

        if (requestId !== catalogRequest) {
        
            return;
        
        }

        catalogBooks = books;

        renderCatalogStatistics(statistics);

        renderCatalogBooks();

    } catch (error) {

        if (requestId !== catalogRequest) {
        
            return;
        
        }

        showEmpty(container, "Unable to load the book catalog.");

        showMessage(error.message, "error");

    }

}


function renderCatalogBooks() {

    const container = document.getElementById("catalog-books");

    const selectedStatus = document.getElementById("status-filter").value;

    const books = catalogBooks.filter(book =>

        !selectedStatus || book.Status === selectedStatus

    );

    container.replaceChildren();

    document.getElementById("catalog-result-count").textContent =

        `${books.length} book(s) found`;

    if (books.length === 0) {

        showEmpty(container, "No books match your search.");

        return;

    }

    const grid = createElement("div", "book-grid");

    books.forEach(book => {

        const card = createBookCard(book);

        addDetail(card, "Author(s)", book.Authors);

        addDetail(card, "ISBN", book.ISBN || "Not assigned");

        addDetail(card, "Imprint", book.ImprintName || "Not assigned");

        addDetail(card, "Publisher", book.PublisherName || "Not assigned");

        grid.appendChild(card);

    });

    container.appendChild(grid);

}


function renderCatalogStatistics(statistics) {

    const container = document.getElementById("catalog-statistics");

    container.replaceChildren();

    const total = statistics.reduce(

        (sum, item) => sum + Number(item.BookCount),

        0

    );

    container.appendChild(
        createStatCard("Total Books", total)
    );

    STATUSES.forEach(status => {

        const item = statistics.find(
            record => record.Status === status
        );

        const count = item ? Number(item.BookCount) : 0;

        container.appendChild(
            createStatCard(status, count)
        );

    });

}


function createStatCard(label, count) {

    const card = createElement("div", "stat-card");

    const number = createElement("h3", "", String(count));

    const name = createElement("p", "", label);

    if (STATUSES.includes(label)) {

        const color = {
            "In Progress": "var(--iron-man)",
            "Submitted": "var(--captain-america)",
            "Editing": "var(--scarlet-witch)",
            "Copyediting": "var(--vision)",
            "Proofreading": "var(--thor)",
            "Ready for Publication": "var(--hawkeye)",
            "Published": "var(--hulk)"
        }[label];

        card.style.borderTopColor = color;

    }

    card.append(number, name);

    return card;

}



document.getElementById("search-form").addEventListener(

    "submit",

    event => {

        event.preventDefault();

        clearMessage();

        loadCatalog();

    }

);


document.getElementById("clear-search").addEventListener(

    "click",

    () => {

        document.getElementById("book-search").value = "";

        document.getElementById("status-filter").value = "";

        clearMessage();

        loadCatalog();

    }

);


document.getElementById("status-filter").addEventListener(

    "change",

    renderCatalogBooks

);



async function initializeApplication() {

    document.getElementById("checkin-date").min = today();

    updateCheckinBookOptions([]);

    await Promise.all([

        loadAuthors(),

        loadEditors()

    ]);

}


initializeApplication();
