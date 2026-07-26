// =========================================
// LibraX Library Management System
// script.js - Part 1
// =========================================

// -------------------------
// Page Navigation
// -------------------------

function showPage(pageId) {

    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    document.getElementById(pageId).classList.add("active");

    if (pageId === "dashboard") {
        loadDashboard();
    }

    if (pageId === "books") {
        loadBooks();
    }

    if (pageId === "issue") {
        loadIssueHistory();
        loadPendingBooks();
    }

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}

// -------------------------
// Dark Mode
// -------------------------

const darkBtn = document.getElementById("darkBtn");

if (darkBtn) {

    darkBtn.onclick = function () {

        document.body.classList.toggle("dark");

    };

}

// -------------------------
// Login
// -------------------------

async function login() {

    let username = document.getElementById("username").value.trim();

    let password = document.getElementById("password").value.trim();

    if (username === "" || password === "") {

        showToast("Enter Username & Password");

        return;

    }

    let response = await fetch("/login", {

        method: "POST",

        headers: {

            "Content-Type": "application/json"

        },

        body: JSON.stringify({

            username: username,

            password: password

        })

    });

    let result = await response.json();

    showToast(result.message);

    if (result.success) {

        showPage("dashboard");

    }

}

// -------------------------
// Dashboard
// -------------------------

async function loadDashboard() {

    let response = await fetch("/dashboard");

    let data = await response.json();

    document.getElementById("totalBook").innerHTML = data.total_books;

    document.getElementById("availableBook").innerHTML = data.available_books;

    document.getElementById("issueCount").innerHTML = data.issued_books;

    if (document.getElementById("homeBookCount"))
        document.getElementById("homeBookCount").innerHTML = data.total_books;

    if (document.getElementById("homeIssueCount"))
        document.getElementById("homeIssueCount").innerHTML = data.issued_books;

    if (document.getElementById("homeAvailableCount"))
        document.getElementById("homeAvailableCount").innerHTML = data.available_books;

}
// =========================================
// BOOK MANAGEMENT
// =========================================

// -------------------------
// Load Books
// -------------------------

async function loadBooks() {

    let response = await fetch("/books");

    let books = await response.json();

    let table = document.getElementById("bookList");

    table.innerHTML = "";

    if (books.length === 0) {

        table.innerHTML = `
        <tr>
            <td colspan="6" style="text-align:center;">
                No Books Available
            </td>
        </tr>
        `;

        return;

    }

    books.forEach(book => {

        table.innerHTML += `

        <tr>

            <td>${book.id}</td>

            <td>${book.name}</td>

            <td>${book.author}</td>

            <td>${book.category}</td>

            <td class="${book.status === "Available" ? "available" : "issued"}">

                ${book.status}

            </td>

            <td>

                <button onclick="issueBook(${book.id})">

                    Issue

                </button>

                <button onclick="updateBook(${book.id})">

                    Edit

                </button>

                <button onclick="deleteBook(${book.id})">

                    Delete

                </button>

            </td>

        </tr>

        `;

    });

}

// -------------------------
// Add Book
// -------------------------

async function addBook() {

    let name = document.getElementById("bookName").value.trim();

    let author = document.getElementById("author").value.trim();

    let category = document.getElementById("category").value;

    if (name === "" || author === "") {

        showToast("Enter Book Details");

        return;

    }

    let response = await fetch("/books", {

        method: "POST",

        headers: {

            "Content-Type": "application/json"

        },

        body: JSON.stringify({

            name: name,

            author: author,

            category: category

        })

    });

    let result = await response.json();

    showToast(result.message);

    document.getElementById("bookName").value = "";

    document.getElementById("author").value = "";

    loadBooks();

    loadDashboard();

}

// -------------------------
// Delete Book
// -------------------------

async function deleteBook(id) {

    if (!confirm("Delete this book?")) {

        return;

    }

    let response = await fetch("/books/" + id, {

        method: "DELETE"

    });

    let result = await response.json();

    showToast(result.message);

    loadBooks();

    loadDashboard();

}

// -------------------------
// Update Book
// -------------------------

async function updateBook(id) {

    let name = prompt("Enter New Book Name");

    if (name == null) return;

    let author = prompt("Enter Author");

    if (author == null) return;

    let category = prompt("Enter Category");

    if (category == null) return;

    let response = await fetch("/books/" + id, {

        method: "PUT",

        headers: {

            "Content-Type": "application/json"

        },

        body: JSON.stringify({

            name: name,

            author: author,

            category: category

        })

    });

    let result = await response.json();

    showToast(result.message);

    loadBooks();

}

// -------------------------
// Search Book
// -------------------------

async function searchBook() {

    let keyword = document.getElementById("search").value.trim();

    let response = await fetch("/books/search?q=" + encodeURIComponent(keyword));

    let books = await response.json();

    let table = document.getElementById("bookList");

    table.innerHTML = "";

    if (books.length === 0) {

        table.innerHTML = `
        <tr>
            <td colspan="6" style="text-align:center;">
                No Books Found
            </td>
        </tr>
        `;

        return;

    }

    books.forEach(book => {

        table.innerHTML += `

        <tr>

            <td>${book.id}</td>

            <td>${book.name}</td>

            <td>${book.author}</td>

            <td>${book.category}</td>

            <td>${book.status}</td>

            <td>

                <button onclick="issueBook(${book.id})">Issue</button>

                <button onclick="updateBook(${book.id})">Edit</button>

                <button onclick="deleteBook(${book.id})">Delete</button>

            </td>

        </tr>

        `;

    });

}
// =========================================
// ISSUE / RETURN
// =========================================

// -------------------------
// Issue Book From Form
// -------------------------

async function issueBookFromForm() {

    let student = document.getElementById("studentName").value.trim();
    let bookId = document.getElementById("bookId").value.trim();

    if (student === "" || bookId === "") {

        showToast("Enter Student Name & Book ID");

        return;

    }

    let response = await fetch("/issue", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({

            student_name: student,

            book_id: Number(bookId)

        })

    });

    let result = await response.json();

    showToast(result.message);

    if (result.success) {

        document.getElementById("studentName").value = "";
        document.getElementById("bookId").value = "";

        loadBooks();
        loadDashboard();
        loadIssueHistory();
        loadPendingBooks();

    }

}

// -------------------------
// Issue Button From Books Table
// -------------------------

function issueBook(bookId) {

    document.getElementById("bookId").value = bookId;

    showPage("issue");

}

// -------------------------
// Return Book
// -------------------------

async function returnBookFromForm() {

    let bookId = document.getElementById("bookId").value.trim();

    if (bookId === "") {

        showToast("Enter Book ID");

        return;

    }

    let response = await fetch("/return/" + bookId, {

        method: "PUT"

    });

    let result = await response.json();

    showToast(result.message);

    if (result.success) {

        document.getElementById("bookId").value = "";

        loadBooks();
        loadDashboard();
        loadIssueHistory();
        loadPendingBooks();

    }

}

// -------------------------
// Issue History
// -------------------------

async function loadIssueHistory() {

    let response = await fetch("/issue/history");

    let history = await response.json();

    let table = document.getElementById("issueHistory");

    table.innerHTML = "";

    if (history.length === 0) {

        table.innerHTML = `
        <tr>
            <td colspan="6" style="text-align:center;">
                No Issue Records
            </td>
        </tr>
        `;

        return;

    }

    history.forEach(item => {

        table.innerHTML += `

        <tr>

            <td>${item.id}</td>

            <td>${item.student_name}</td>

            <td>${item.book_name}</td>

            <td>${item.issue_date}</td>

            <td>${item.return_date}</td>

            <td>${item.status}</td>

        </tr>

        `;

    });

}

// -------------------------
// Pending Books
// -------------------------

async function loadPendingBooks() {

    let response = await fetch("/issue/pending");

    let pending = await response.json();

    let table = document.getElementById("pendingBooks");

    table.innerHTML = "";

    if (pending.length === 0) {

        table.innerHTML = `
        <tr>
            <td colspan="3" style="text-align:center;">
                No Pending Books
            </td>
        </tr>
        `;

        return;

    }

    pending.forEach(item => {

        table.innerHTML += `

        <tr>

            <td>${item.student_name}</td>

            <td>${item.book_name}</td>

            <td>${item.issue_date}</td>

        </tr>

        `;

    });

}
// =========================================
// TOAST NOTIFICATION
// =========================================

function showToast(message) {

    let toast = document.getElementById("toast");

    toast.innerHTML = message;

    toast.classList.add("show");

    setTimeout(() => {

        toast.classList.remove("show");

    }, 3000);

}


// =========================================
// REFRESH ALL DATA
// =========================================

async function refreshAll() {

    await loadDashboard();

    await loadBooks();

    await loadIssueHistory();

    await loadPendingBooks();

}


// =========================================
// HOME CARD UPDATE
// =========================================

async function updateHomeCards() {

    let response = await fetch("/dashboard");

    let data = await response.json();

    if(document.getElementById("homeBookCount"))
        document.getElementById("homeBookCount").innerHTML=data.total_books;

    if(document.getElementById("homeIssueCount"))
        document.getElementById("homeIssueCount").innerHTML=data.issued_books;

    if(document.getElementById("homeAvailableCount"))
        document.getElementById("homeAvailableCount").innerHTML=data.available_books;

}


// =========================================
// AUTO REFRESH
// =========================================

setInterval(function(){

    loadDashboard();

},10000);


// =========================================
// PAGE LOAD
// =========================================

window.onload = async function(){

    await refreshAll();

    await updateHomeCards();

    showToast("Welcome to LibraX Library Management System");

};


// =========================================
// ENTER KEY SUPPORT
// =========================================

document.addEventListener("keydown",function(e){

    if(e.key==="Enter"){

        let page=document.querySelector(".page.active");

        if(page && page.id==="login"){

            login();

        }

    }

});


// =========================================
// LOGOUT (Optional)
// =========================================

function logout(){

    showToast("Logged Out");

    setTimeout(function(){

        showPage("login");

    },500);

}