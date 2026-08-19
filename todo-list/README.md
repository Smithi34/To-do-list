# To-Do List Application

## Description
**Ledger** is a to-do list web app built with plain HTML, CSS, and JavaScript — no frameworks, no build step. It's styled like a hand-ruled notebook page: a ruled paper background, a serif display title, and moss-green ink accents. Tasks are stored in the browser's Local Storage, so a list survives page refreshes and browser restarts.

## Features
- Add, edit, complete, and delete tasks
- Live, case-insensitive, partial-word search
- Completed tasks shown with a strikethrough
- All data persisted automatically to Local Storage
- Fully responsive layout (desktop, laptop, tablet, mobile)
- Empty-input validation (can't add a blank task)
- Empty-state and "no search results" messaging

## Technologies Used
- **HTML5** — semantic structure
- **CSS3** — custom properties, flexbox, media queries, no frameworks
- **JavaScript (ES6+)** — `let`/`const`, arrays, objects, template literals, DOM APIs
- **Web Storage API** — `localStorage` for persistence
- **Google Fonts** — Fraunces (display), Work Sans (body), IBM Plex Mono (utility text)

## CRUD Operations
| Operation | How it works |
|---|---|
| **Create** | Type a task and click "Add task" (or press Enter). `addTask()` pushes a new `{ id, text, completed }` object into the `tasks` array. |
| **Read** | `renderTasks()` clears and rebuilds the `<ul>` from the `tasks` array every time it changes. |
| **Update** | Click the edit icon to turn a task into an inline text field; saving calls `editTask()`. Checking the box calls `toggleTask()` to flip completion status. |
| **Delete** | Click the trash icon; `deleteTask()` removes the task with `Array.prototype.filter()`. |

## Local Storage
Every change (add, edit, delete, toggle) calls `saveTasks()`, which writes the array with:
```js
localStorage.setItem("ledger.tasks", JSON.stringify(tasks));
```
On page load, `loadTasks()` reads it back with:
```js
const saved = localStorage.getItem("ledger.tasks");
tasks = saved ? JSON.parse(saved) : [];
```
This means tasks — including their completed/uncompleted state — survive a refresh or a fully closed and reopened browser.

## Search Functionality
The search box filters the visible list on every keystroke:
```js
tasks.filter(t => t.text.toLowerCase().includes(query.toLowerCase()));
```
This is case-insensitive and matches partial words (e.g. searching `learn` matches "Learn JavaScript" and "Learn Python"). Search only changes what's *displayed* — it never modifies or deletes the underlying `tasks` array in storage.

## Responsive Design
CSS media queries adjust the layout at three breakpoints:
- `≤720px` (tablet) — narrower content column, smaller title
- `≤480px` (mobile) — the add-task row stacks vertically, task action buttons stack
- `≤340px` (small phones) — further type-scale reduction

The app also respects `prefers-reduced-motion` for users who've disabled animation.

## Project Structure
```
todo-list/
│
├── index.html   # App structure: heading, input, search, task list
├── style.css    # Layout, colors, typography, responsive rules
├── script.js    # All app logic: CRUD, search, Local Storage
└── README.md
```

## How to Run
1. Download or clone the `todo-list` folder.
2. Open `index.html` directly in any modern browser — no server or build tools required.
3. Start adding tasks. They'll still be there next time you open the file.

## Screenshots
_Add screenshots here after running the app locally, e.g.:_
- `screenshots/desktop.png` — full desktop view
- `screenshots/mobile.png` — mobile layout
- `screenshots/completed.png` — a task marked complete

## Future Improvements
- Drag-and-drop task reordering
- Due dates and priority tags
- Filter buttons (All / Active / Completed)
- Sync across devices with a backend instead of Local Storage
- Undo option after deleting a task
