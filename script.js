
// ========================================
// BLUSHBUDGET - INCOME & EXPENSE TRACKER
// ========================================


// Get HTML Elements
const transactionForm = document.getElementById("transaction-form");

const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const totalIncomeElement = document.getElementById("total-income");
const totalExpensesElement = document.getElementById("total-expenses");
const balanceElement = document.getElementById("balance");

const transactionList = document.getElementById("transaction-list");
const emptyMessage = document.getElementById("empty-message");
const errorMessage = document.getElementById("error-message");

const searchInput = document.getElementById("search-input");
const filterType = document.getElementById("filter-type");

const themeToggle = document.getElementById("theme-toggle");
const exportButton = document.getElementById("export-btn");

const expenseChart = document.getElementById("expense-chart");
const chartLegend = document.getElementById("chart-legend");


// ========================================
// LOCAL STORAGE
// ========================================

let transactions = [];

try {
    const savedTransactions = localStorage.getItem("blushBudgetTransactions");

    if (savedTransactions) {
        const parsedTransactions = JSON.parse(savedTransactions);

        if (Array.isArray(parsedTransactions)) {
            transactions = parsedTransactions;
        }
    }
} catch (error) {
    console.error("Unable to load saved transactions:", error);
    transactions = [];
}


// Save Transactions
function saveTransactions() {
    localStorage.setItem(
        "blushBudgetTransactions",
        JSON.stringify(transactions)
    );
}


// ========================================
// DATE
// ========================================

function setTodayDate() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    dateInput.value = `${year}-${month}-${day}`;
}

setTodayDate();


// ========================================
// CURRENCY FORMAT
// ========================================

function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2
    }).format(amount);
}


// ========================================
// ADD TRANSACTION
// ========================================

transactionForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    errorMessage.textContent = "";

    // Validation
    if (
        description === "" ||
        amountInput.value.trim() === "" ||
        type === "" ||
        category === "" ||
        date === ""
    ) {
        errorMessage.textContent = "Please fill all the fields!";
        return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
        errorMessage.textContent = "Please enter a valid positive amount!";
        return;
    }

    const transaction = {
        id: Date.now().toString() + Math.random().toString(36).slice(2),
        description: description,
        amount: amount,
        type: type,
        category: category,
        date: date
    };

    transactions.push(transaction);

    saveTransactions();

    transactionForm.reset();

    setTodayDate();

    errorMessage.textContent = "";

    updateDashboard();

});


// ========================================
// UPDATE DASHBOARD
// ========================================

function updateDashboard() {

    const totalIncome = transactions
        .filter(transaction => transaction.type === "income")
        .reduce((total, transaction) => total + Number(transaction.amount), 0);

    const totalExpenses = transactions
        .filter(transaction => transaction.type === "expense")
        .reduce((total, transaction) => total + Number(transaction.amount), 0);

    const balance = totalIncome - totalExpenses;

    totalIncomeElement.textContent = formatCurrency(totalIncome);

    totalExpensesElement.textContent = formatCurrency(totalExpenses);

    balanceElement.textContent = formatCurrency(balance);

    displayTransactions();

    drawExpenseChart();

}


// ========================================
// DISPLAY TRANSACTIONS
// ========================================

function displayTransactions() {

    transactionList.innerHTML = "";

    const searchText = searchInput.value.toLowerCase().trim();

    const selectedType = filterType.value;

    const filteredTransactions = transactions.filter(transaction => {

        const matchesSearch =
            transaction.description.toLowerCase().includes(searchText) ||
            transaction.category.toLowerCase().includes(searchText);

        const matchesType =
            selectedType === "all" ||
            transaction.type === selectedType;

        return matchesSearch && matchesType;

    });

    // Newest transactions first
    const sortedTransactions = [...filteredTransactions].sort(
        (a, b) => b.date.localeCompare(a.date)
    );

    if (sortedTransactions.length === 0) {

        emptyMessage.style.display = "block";

        if (transactions.length === 0) {
            emptyMessage.textContent =
                "No transactions found. Add your first transaction! 💗";
        } else {
            emptyMessage.textContent =
                "No matching transactions found!";
        }

        return;

    }

    emptyMessage.style.display = "none";

    sortedTransactions.forEach(transaction => {

        const item = document.createElement("div");

        item.className = "transaction-item";

        if (transaction.type === "expense") {
            item.classList.add("expense");
        }

        const details = document.createElement("div");

        details.className = "transaction-details";

        const title = document.createElement("h3");

        title.textContent = transaction.description;

        const category = document.createElement("p");

        category.textContent = "Category: " + transaction.category;

        const date = document.createElement("p");

        date.textContent = "Date: " + transaction.date;

        details.appendChild(title);
        details.appendChild(category);
        details.appendChild(date);


        const rightSection = document.createElement("div");

        rightSection.className = "transaction-right";

        const amount = document.createElement("div");

        amount.className = "transaction-amount";

        if (transaction.type === "income") {

            amount.textContent = "+ " + formatCurrency(transaction.amount);

            amount.classList.add("income-text");

        } else {

            amount.textContent = "- " + formatCurrency(transaction.amount);

            amount.classList.add("expense-text");

        }


        const actions = document.createElement("div");

        actions.className = "transaction-actions";


        // Edit Button
        const editButton = document.createElement("button");

        editButton.textContent = "Edit";

        editButton.className = "edit-btn";

        editButton.type = "button";

        editButton.dataset.id = transaction.id;

        editButton.dataset.action = "edit";


        // Delete Button
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.className = "delete-btn";

        deleteButton.type = "button";

        deleteButton.dataset.id = transaction.id;

        deleteButton.dataset.action = "delete";


        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        rightSection.appendChild(amount);
        rightSection.appendChild(actions);

        item.appendChild(details);
        item.appendChild(rightSection);

        transactionList.appendChild(item);

    });

}


// ========================================
// SEARCH
// ========================================

searchInput.addEventListener("input", function () {

    displayTransactions();

});


// ========================================
// FILTER
// ========================================

filterType.addEventListener("change", function () {

    displayTransactions();

});


// ========================================
// EDIT AND DELETE
// ========================================

transactionList.addEventListener("click", function (event) {

    const button = event.target.closest("button");

    if (!button) {
        return;
    }

    const transactionId = button.dataset.id;

    const action = button.dataset.action;

    const transactionIndex = transactions.findIndex(
        transaction => transaction.id === transactionId
    );

    if (transactionIndex === -1) {
        return;
    }


    // DELETE
    if (action === "delete") {

        const confirmDelete = confirm(
            "Are you sure you want to delete this transaction?"
        );

        if (confirmDelete) {

            transactions.splice(transactionIndex, 1);

            saveTransactions();

            updateDashboard();

        }

    }


    // EDIT
    if (action === "edit") {

        const transaction = transactions[transactionIndex];

        const newDescription = prompt(
            "Enter new description:",
            transaction.description
        );

        if (newDescription === null) {
            return;
        }

        if (newDescription.trim() === "") {
            alert("Description cannot be empty!");
            return;
        }

        const newAmount = prompt(
            "Enter new amount:",
            transaction.amount
        );

        if (newAmount === null) {
            return;
        }

        const parsedAmount = Number(newAmount);

        if (
            newAmount.trim() === "" ||
            !Number.isFinite(parsedAmount) ||
            parsedAmount <= 0
        ) {
            alert("Please enter a valid positive amount!");
            return;
        }

        transaction.description = newDescription.trim();

        transaction.amount = parsedAmount;

        saveTransactions();

        updateDashboard();

    }

});


// ========================================
// DARK MODE / LIGHT MODE
// ========================================

const savedTheme = localStorage.getItem("blushTheme");

if (savedTheme === "dark") {

    document.body.classList.add("dark-mode");

    themeToggle.textContent = "☀️ Light Mode";

}


themeToggle.addEventListener("click", function () {

    document.body.classList.toggle("dark-mode");

    const isDarkMode = document.body.classList.contains("dark-mode");

    if (isDarkMode) {

        themeToggle.textContent = "☀️ Light Mode";

        localStorage.setItem("blushTheme", "dark");

    } else {

        themeToggle.textContent = "🌙 Dark Mode";

        localStorage.setItem("blushTheme", "light");

    }

});


// ========================================
// EXPENSE CATEGORY PIE CHART
// ========================================

function drawExpenseChart() {

    const ctx = expenseChart.getContext("2d");

    ctx.clearRect(0, 0, expenseChart.width, expenseChart.height);

    chartLegend.innerHTML = "";

    const categoryTotals = {};

    transactions
        .filter(transaction => transaction.type === "expense")
        .forEach(transaction => {

            const category = transaction.category;

            categoryTotals[category] =
                (categoryTotals[category] || 0) + Number(transaction.amount);

        });


    const categories = Object.keys(categoryTotals);

    const totalExpense = Object.values(categoryTotals)
        .reduce((total, amount) => total + amount, 0);


    // No Expense Data
    if (totalExpense === 0) {

        ctx.font = "16px Arial";

        ctx.textAlign = "center";

        ctx.fillStyle = document.body.classList.contains("dark-mode")
            ? "#FCE7F0"
            : "#A77D8C";

        ctx.fillText(
            "No expense data available",
            expenseChart.width / 2,
            expenseChart.height / 2
        );

        return;

    }


    const colors = [
        "#E879A0",
        "#B48EDE",
        "#79C9B0",
        "#F2B66D",
        "#8E9FE6",
        "#E98B86",
        "#B7A0A8",
        "#72B7D2",
        "#C2A36B"
    ];


    let startAngle = -Math.PI / 2;

    categories.forEach((category, index) => {

        const amount = categoryTotals[category];

        const sliceAngle = (amount / totalExpense) * Math.PI * 2;

        const endAngle = startAngle + sliceAngle;

        const color = colors[index % colors.length];


        // Draw Pie Slice
        ctx.beginPath();

        ctx.moveTo(200, 145);

        ctx.arc(
            200,
            145,
            95,
            startAngle,
            endAngle
        );

        ctx.closePath();

        ctx.fillStyle = color;

        ctx.fill();


        // Legend
        const percentage = ((amount / totalExpense) * 100).toFixed(1);

        const legendItem = document.createElement("div");

        legendItem.className = "legend-item";

        const colorBox = document.createElement("span");

        colorBox.className = "legend-color";

        colorBox.style.backgroundColor = color;

        const label = document.createElement("span");

        label.textContent =
            `${category}: ${formatCurrency(amount)} (${percentage}%)`;

        legendItem.appendChild(colorBox);

        legendItem.appendChild(label);

        chartLegend.appendChild(legendItem);


        startAngle = endAngle;

    });

}


// ========================================
// EXPORT TRANSACTIONS AS CSV
// ========================================

exportButton.addEventListener("click", function () {

    if (transactions.length === 0) {

        alert("No transactions available to export!");

        return;

    }


    const headers = [
        "Description",
        "Amount",
        "Type",
        "Category",
        "Date"
    ];


    // Escape special CSV characters
    const escapeCSV = function (value) {

        return `"${String(value).replace(/"/g, '""')}"`;

    };


    const rows = transactions.map(transaction => [

        transaction.description,

        transaction.amount,

        transaction.type,

        transaction.category,

        transaction.date

    ]);


    const csvContent = [headers, ...rows]

        .map(row => row.map(escapeCSV).join(","))

        .join("\n");


    const blob = new Blob(

        ["\uFEFF" + csvContent],

        { type: "text/csv;charset=utf-8;" }

    );


    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = "BlushBudget_Transactions.csv";

    document.body.appendChild(link);

    link.click();

    link.remove();

    URL.revokeObjectURL(url);

});


// ========================================
// INITIAL DASHBOARD LOAD
// ========================================

updateDashboard();
