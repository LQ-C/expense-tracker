# Resit — Expense Tracker

## Run the app

1. Open the expense-tracker folder.
2. Double-click index.html to open it in a browser. Keep style.css and script.js in the same folder.
3. Click **+ Add Expense**. Enter a title, an amount in RM, a category and a date in the popup. Click **Add Expense** to save. Use **Cancel**, **×** or Escape to close without saving.
   Pick a category using its icon. Choose **Today**, **Yesterday** or a calendar date. The date defaults to today unless you're viewing another month.
4. Click the **pencil** icon to change a record, then **Save Changes**. The **bin** icon immediately removes a record.
5. The page opens on the current month. Use the arrows or month picker to see another month's total, expense count and records. Choose **All months** for the full history. In monthly view, saving an expense switches to its month.

Expenses appear newest first by expense date in both views. Changing a date automatically moves the expense to its new position.

No installation or server is needed. Use the same file and browser profile to see saved expenses. Browsers can handle localStorage differently for local files. Clearing browser data can erase the records.

## Monthly spending chart

Resit compares the selected month's spending with the previous calendar month. If that month has no spending, it shows the transaction count instead. The receipt highlights the largest category.

Each bar shows one month's total in RM. Each colour represents an expense category. Hover over a bar to see the breakdown or select a month to view its expenses. The chart shows the selected year. In **All months** view the chart shows the current year, while the table and total include every year.

The **Category split** doughnut chart shows how much each category contributes to the displayed total. Select a month to see that month's breakdown, or choose **All months** to include every year.

## How it works

The HTML defines the form, total and table. CSS controls the layout. JavaScript keeps an array named `expenses`. Each item is an object with a title, amount in sen, category and date. For example, RM 12.50 is stored as 1250 sen so the app can add whole numbers.

When the page opens, `JSON.parse` turns the saved text back into an array. If nothing has been saved, the app starts with an empty array.

| Function | What it does |
| --- | --- |
| `localDay(offset)` | Formats today or yesterday using the computer's local calendar. |
| `updateDateButtons()` | Highlights the shortcut that matches the selected date. |
| `showComparison(total, period)` | Calculates the percentage change from the previous month. |
| `showPie(amounts, total, period)` | Divides each category amount by the displayed total to find its share. CSS draws the slices using the same colours as the bars. |
| `showChart()` | Groups expenses by month and category. It uses the largest monthly total to scale all 12 bars, then stacks one coloured segment per category using CSS. |
| `monthKey(date)` | Turns a local date into a year and month such as 2026-03. |
| `changeMonth(step)` | Moves the displayed month backward or forward by one, including across years. |
| `submitExpense(event)` | Stops the page from reloading, checks the inputs and shows an alert for invalid entries. If `editIndex` is -1, it adds an expense. Otherwise it replaces the item at that position. |
| `editExpense(index)` | Fills in the form from the selected row and remembers its position in the array. |
| `newExpense()` | Clears the fields, sets the edit position to -1 and opens the popup for a new record. |
| `deleteExpense(index)` | Removes one item with `splice` and saves the remaining expenses. |
| `saveExpenses()` | Converts the array to text with `JSON.stringify`, saves it in localStorage and refreshes the display. |
| `showExpenses()` | Skips dates outside the selected month, adds up the visible expenses and counts the rows. Edit and Delete use the original array positions. |
| `formatMoney(sen)` | Divides sen by 100 and displays RM with two decimal places. |

## Quick check

Add Lunch for RM 12.50 and Bus for RM 3.00. The total should be RM 15.50. Refresh the page, change Lunch to RM 10.00 and check for RM 13.00. Delete both rows to return to RM 0.00.
