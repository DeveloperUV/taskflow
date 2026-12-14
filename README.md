# TaskFlow — Interview Project

A responsive task-management dashboard built with semantic HTML, modern CSS, and vanilla JavaScript.

## Run the project
1. Download and extract the ZIP.
2. Open the `taskflow-interview-project` folder in VS Code.
3. Open `index.html` in a browser, or use the VS Code Live Server extension.
4. Add, edit, complete, search, filter, sort, and delete tasks. Refresh the page to verify LocalStorage persistence.

No build tools or package installation are required.

## Features
- Dashboard statistics and completion progress
- Create, edit, complete, and delete tasks (CRUD)
- Search by task title
- Filter by status and priority
- Sort by creation date, priority, or title
- Project categories and add-project interaction
- Today and Important views
- Light/dark appearance preference
- LocalStorage persistence
- Responsive layout and accessible labels/dialog semantics
- Empty states, confirmation prompts, and toast feedback

## Project structure
```text
taskflow-interview-project/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── app.js
└── README.md
```

## JavaScript concepts demonstrated
- `const` and `let`
- Strings, numbers, booleans, arrays, and objects
- Array methods: `filter()`, `map()`, `find()`, `forEach()`, `sort()`
- Loops and conditional logic
- Functions and return values
- DOM selection and dynamic element creation
- Event listeners and form submission
- Event object and `preventDefault()`
- Template literals and spread syntax
- JSON serialization and parsing
- LocalStorage
- Date formatting with `Intl.DateTimeFormat`
- Defensive error handling with `try...catch`

## Important implementation notes
- The `tasks` array is the app's in-memory state.
- `render()` refreshes the dashboard and visible task list from that state.
- Mutating operations update the state, save it to LocalStorage, and call `render()`.
- Task titles are inserted with `textContent`, rather than interpolated into HTML, to avoid treating user-entered text as markup.
- This is a frontend-only demo. It does not include authentication, a server, cloud sync, or a shared database. Data is stored in the current browser only.

## Suggested interview walkthrough
1. Explain the user problem: keeping track of tasks and priorities.
2. Show the dashboard and explain the four derived statistics.
3. Create a task, edit it, mark it complete, and delete it.
4. Search and filter tasks.
5. Refresh the page and show that LocalStorage retains the data.
6. Explain the architecture: state → functions → persistence → render.

Be truthful about the work you personally completed and the parts you are still learning. Use this project as a codebase to understand and explain, not as a claim that you independently wrote every line.
