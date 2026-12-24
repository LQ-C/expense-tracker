# Resit — Expense Tracker

Resit is a personal expense tracker for recording daily purchases in Malaysian ringgit (RM) and comparing spending across months.

[Try the live demo](https://lq-c.github.io/expense-tracker/)

## Features

- Add, edit and delete expenses with a title, amount, category and date.
- Select a month to see its total and compare it with the previous month.
- Click a bar in the yearly chart to view that month's transactions.
- See each category's share of spending in a doughnut chart.

## How to run

Download and extract the repository ZIP, or clone it with Git. Open the `expense-tracker` folder and choose either option below.

### Option 1 — Open in a browser

Double-click `index.html`. Keep `style.css` and `script.js` in the same folder. No installation is needed.

### Option 2 — Run with Docker

1. Start Docker Desktop.
2. Open a terminal in the folder containing `compose.yaml` and run the following command.

   ```bash
   docker compose up --build -d
   ```

3. Once the container starts, open [http://localhost:8081](http://localhost:8081).

Docker Compose builds the image and starts Nginx in the background. Port 8081 on your computer connects to port 80 inside the container.

To stop the app, run `docker compose down` in the same folder.

## Try it out

Click **Add expense** and enter Lunch for RM 12.50 under Food. Add a bus fare of RM 3.00 under Transport for the same date. If you started with an empty month, the total should be **RM 15.50**. Refresh the page and select that month again to check that both entries were saved.

## How it works

HTML defines the form and transaction table. CSS styles the page and charts. Vanilla JavaScript validates entries, calculates totals and updates the display.

Resit saves expenses in the browser's `localStorage`. The live demo, local file and Docker site each have separate records. Use the same browser profile and address to return to your entries.
