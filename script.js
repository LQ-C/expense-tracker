const form = document.getElementById("expenseForm");
const dialog = document.getElementById("expenseDialog");
const dialogTitle = document.getElementById("dialogTitle");
const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const categoryInput = form.elements.namedItem("category");
const dateInput = document.getElementById("date");
const todayButton = document.getElementById("today");
const yesterdayButton = document.getElementById("yesterday");
const saveButton = document.getElementById("saveButton");
const rows = document.getElementById("rows");
const month = document.getElementById("month");

// Start with an empty list on the first visit.
const expenses = JSON.parse(localStorage.getItem("expenses")) || [];
let editIndex = -1;

// Start with the current month using the computer's local date.
function monthKey(date) {
  return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0");
}
month.value = monthKey(new Date());

function changeMonth(step) {
  const start = month.value ? new Date(month.value + "-01T00:00") : new Date();
  start.setDate(1);
  start.setMonth(start.getMonth() + step);
  month.value = monthKey(start);
  showExpenses();
}

function formatMoney(sen) {
  return "RM " + (sen / 100).toFixed(2);
}

// Use the same categories as the expense form.
const categories = [];
for (const option of categoryInput) {
  categories.push(option.value);
  const label = document.createElement("span");
  label.className = option.value;
  label.textContent = option.value;
  document.getElementById("legend").appendChild(label);
}

// Group expenses by month and category, keeping all amounts in sen.
function showChart() {
  const year = (month.value || monthKey(new Date())).slice(0, 4);
  document.getElementById("chartYear").textContent = year;
  const months = [];
  let highest = 0;
  for (let i = 0; i < 12; i++) {
    months.push({ total: 0, amounts: {} });
  }
  for (const expense of expenses) {
    if (expense.date.slice(0, 4) !== year) continue;
    const item = months[Number(expense.date.slice(5, 7)) - 1];
    const category = expense.category;
    item.amounts[category] = (item.amounts[category] || 0) + expense.sen;
    item.total += expense.sen;
    highest = Math.max(highest, item.total);
  }

  // Give every bar the same scale, even when the year is empty.
  const limit = Math.max(200, Math.ceil(highest / 200) * 200);
  document.getElementById("high").textContent = (limit / 100).toLocaleString("en-GB");
  document.getElementById("middle").textContent = (limit / 200).toLocaleString("en-GB");
  const bars = document.getElementById("bars");
  bars.textContent = "";
  const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  for (let i = 0; i < 12; i++) {
    const key = year + "-" + String(i + 1).padStart(2, "0");
    const button = document.createElement("button");
    button.setAttribute("aria-pressed", month.value === key);
    button.title = names[i] + " " + year + " · " + formatMoney(months[i].total);
    const stack = document.createElement("span");
    stack.className = "stack";
    for (const category of categories) {
      const amount = months[i].amounts[category];
      if (!amount) continue;
      const part = document.createElement("span");
      part.className = category;
      part.style.height = (amount / limit * 100) + "%";
      stack.appendChild(part);
      button.title += "\n" + category + ": " + formatMoney(amount);
    }
    button.setAttribute("aria-label", button.title);
    button.append(stack, names[i]);
    button.onclick = function () {
      month.value = key;
      showExpenses();
      bars.children[i].focus({ preventScroll: true });
    };
    bars.appendChild(button);
  }
}

// Build the pie from the visible expenses, using the bar chart's colours.
function showPie(amounts, total, period) {
  document.getElementById("piePeriod").textContent = period;
  document.getElementById("pieContent").hidden = total === 0;
  document.getElementById("pieEmpty").hidden = total > 0;
  const shares = document.getElementById("shares");
  shares.textContent = "";
  const slices = [];
  const top = document.getElementById("top");
  top.textContent = "";
  let largest = 0;
  let end = 0;

  for (const category of categories) {
    const amount = amounts[category];
    if (!amount) continue;
    const percent = amount / total * 100;
    const item = document.createElement("li");
    item.className = category;
    item.textContent = category;
    const share = document.createElement("strong");
    share.textContent = percent < 0.1 ? "<0.1%" : Number(percent.toFixed(1)) + "%";
    const money = document.createElement("small");
    money.textContent = formatMoney(amount);
    if (amount > largest) {
      largest = amount;
      top.textContent = category + " " + share.textContent;
    }
    item.append(share, money);
    shares.appendChild(item);

    const color = getComputedStyle(item).getPropertyValue("--bar");
    slices.push(color + " " + end + "% " + (end + percent) + "%");
    end += percent;
  }
  const pie = document.getElementById("pie");
  pie.style.background = slices.length ? "conic-gradient(" + slices.join(", ") + ", transparent 100%)" : "";
}

// Rebuild the table and calculate the total in the same loop.
function showExpenses() {
  // Dates use YYYY-MM-DD, so comparing them as text puts newer dates first.
  expenses.sort(function (a, b) {
    return b.date.localeCompare(a.date);
  });

  rows.textContent = "";
  let total = 0;
  const amounts = {};

  for (let i = 0; i < expenses.length; i++) {
    const expense = expenses[i];
    // Skip other months but keep the original array index for Edit and Delete.
    if (month.value && !expense.date.startsWith(month.value + "-")) {
      continue;
    }
    total += expense.sen;
    amounts[expense.category] = (amounts[expense.category] || 0) + expense.sen;

    const row = rows.insertRow();
    row.insertCell().textContent = expense.title;
    const category = document.createElement("span");
    category.className = expense.category;
    category.textContent = expense.category;
    row.insertCell().appendChild(category);
    const day = new Date(expense.date + "T00:00");
    row.insertCell().textContent = day.toLocaleDateString("en-GB", { dateStyle: "medium" });
    row.insertCell().textContent = formatMoney(expense.sen);

    // Copy the two icon buttons from the HTML template for this row.
    const actions = row.insertCell();
    actions.appendChild(document.getElementById("actions").content.cloneNode(true));
    const edit = actions.querySelector(".edit");
    edit.setAttribute("aria-label", "Edit " + expense.title);
    edit.onclick = function () { editExpense(i); };
    const remove = actions.querySelector(".delete");
    remove.setAttribute("aria-label", "Delete " + expense.title);
    remove.onclick = function () { deleteExpense(i); };
  }

  document.getElementById("total").textContent = formatMoney(total);
  document.getElementById("count").textContent = rows.childElementCount;
  document.getElementById("empty").hidden = rows.childElementCount > 0;
  const period = document.getElementById("periodLabel");
  period.textContent = "All months";
  if (month.value) {
    const date = new Date(month.value + "-01T00:00");
    period.textContent = date.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  }
  document.getElementById("allMonths").textContent = month.value ? "All months" : "This month";
  document.getElementById("message").textContent = month.value
    ? "No expenses recorded for this month."
    : "No expenses recorded yet.";
  showChart();
  showPie(amounts, total, period.textContent);
  document.getElementById("receiptTotal").textContent = formatMoney(total);
  showComparison(total, period.textContent);
}

// Compare recorded spending with the previous calendar month.
function showComparison(total, period) {
  const note = document.getElementById("comparison");
  document.querySelector(".summary h2").textContent = month.value ? "Total spent in " + period : "Total spent";
  note.textContent = rows.children.length === 1 ? "1 transaction" : rows.children.length + " transactions";
  if (!month.value) return;

  const prior = new Date(month.value + "-01T00:00");
  prior.setMonth(prior.getMonth() - 1);
  const key = monthKey(prior);
  let before = 0;
  for (const item of expenses) {
    if (item.date.startsWith(key)) before += item.sen;
  }
  if (before > 0) {
    const change = (total - before) / before * 100;
    const arrow = change > 0 ? "↑ " : change < 0 ? "↓ " : "";
    note.textContent = arrow + Math.abs(change).toFixed(1) + "% vs " + prior.toLocaleDateString("en-GB", { month: "long" });
  }
}

function saveExpenses() {
  localStorage.setItem("expenses", JSON.stringify(expenses));
  showExpenses();
}

// Use local calendar dates, including when yesterday was in another month.
function localDay(offset) {
  const day = new Date();
  day.setDate(day.getDate() + offset);
  return monthKey(day) + "-" + String(day.getDate()).padStart(2, "0");
}

function updateDateButtons() {
  todayButton.setAttribute("aria-pressed", dateInput.value === localDay(0));
  yesterdayButton.setAttribute("aria-pressed", dateInput.value === localDay(-1));
}

// Copy a row into the form and remember which row to update.
function editExpense(index) {
  const expense = expenses[index];
  titleInput.value = expense.title;
  amountInput.value = (expense.sen / 100).toFixed(2);
  categoryInput.value = expense.category;
  dateInput.value = expense.date;
  updateDateButtons();
  editIndex = index;
  dialogTitle.textContent = "Edit Expense";
  saveButton.textContent = "Save Changes";
  dialog.showModal();
}

// Avoid assigning today's date when browsing another month.
function newExpense() {
  form.reset();
  if (!month.value || month.value === monthKey(new Date())) dateInput.value = localDay(0);
  updateDateButtons();
  editIndex = -1;
  dialogTitle.textContent = "Add Expense";
  saveButton.textContent = "Add Expense";
  dialog.showModal();
}

function deleteExpense(index) {
  expenses.splice(index, 1);
  saveExpenses();
}

// Check the form, then add a new expense or replace the edited one.
function submitExpense(event) {
  event.preventDefault();
  const title = titleInput.value.trim();
  if (!title || !categoryInput.value || !dateInput.value) {
    alert("Enter a title and select a category and date.");
    return;
  }
  if (!amountInput.validity.valid) {
    alert("Enter an amount greater than zero with up to two decimal places.");
    return;
  }

  const expense = {
    title: title,
    sen: Math.round(Number(amountInput.value) * 100),
    category: categoryInput.value,
    date: dateInput.value
  };

  if (editIndex === -1) {
    expenses.push(expense);
  } else {
    expenses[editIndex] = expense;
  }
  // Show the saved row even if its date belongs to another month.
  if (month.value) month.value = expense.date.slice(0, 7);
  saveExpenses();
  dialog.close();
}

todayButton.onclick = function () {
  dateInput.value = localDay(0);
  updateDateButtons();
};
yesterdayButton.onclick = function () {
  dateInput.value = localDay(-1);
  updateDateButtons();
};
dateInput.oninput = updateDateButtons;
document.getElementById("newExpense").onclick = newExpense;
document.getElementById("cancel").onclick = function () { dialog.close(); };
document.getElementById("closeDialog").onclick = function () { dialog.close(); };
document.getElementById("previous").onclick = function () { changeMonth(-1); };
document.getElementById("next").onclick = function () { changeMonth(1); };
document.getElementById("allMonths").onclick = function () {
  month.value = month.value ? "" : monthKey(new Date());
  showExpenses();
};
month.addEventListener("change", showExpenses);
form.addEventListener("submit", submitExpense);
showExpenses();
