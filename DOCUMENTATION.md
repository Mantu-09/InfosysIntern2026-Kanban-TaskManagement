# Kanban Flow - Task Manager Documentation

## Project Overview

**Kanban Flow** is a web-based Kanban Task Manager built with Angular 21. It provides a visual way to manage tasks through a drag-and-drop interface with four workflow stages: New Task, In Progress, Completed, and Delivered.

### Key Features
- ✅ Create, edit, and delete tasks
- ✅ Drag-and-drop tasks between columns
- ✅ Reorder tasks within columns
- ✅ LocalStorage persistence (no backend required)
- ✅ Task priority levels (Low, Medium, High)
- ✅ Real-time notifications (snackbars)
- ✅ Responsive design with Tailwind CSS

---

## System Architecture

### Technology Stack
| Technology | Version | Purpose |
|------------|---------|---------|
| Angular | 21.x | Frontend Framework |
| TypeScript | 5.9.x | Programming Language |
| Tailwind CSS | 3.x | Styling |
| Angular CDK | 21.x | Drag & Drop |
| LocalStorage | N/A | Data Persistence |

### Project Structure

```
src/app/
├── models/                    # Data interfaces and types
│   ├── task.model.ts         # Task interface definition
│   ├── column.model.ts       # Kanban column configuration
│   └── index.ts              # Barrel exports
│
├── services/                  # Business logic layer
│   ├── task.service.ts       # Task CRUD & LocalStorage
│   ├── task.service.spec.ts  # Task service tests
│   ├── notification.service.ts    # Snackbar notifications
│   ├── notification.service.spec.ts
│   └── index.ts
│
├── components/                # Reusable UI components
│   ├── header/               # Navigation bar
│   ├── task-card/            # Individual task display
│   ├── kanban-column/        # Column with drag-drop
│   ├── task-form/            # Create/edit modal
│   ├── confirm-dialog/       # Delete confirmation
│   ├── snackbar/             # Notification toasts
│   └── index.ts
│
├── pages/                     # Full page components
│   └── kanban-board/         # Main Kanban board page
│
├── app.routes.ts             # Route definitions
├── app.config.ts             # App configuration
└── app.ts                    # Root component
```

### Component Architecture

```
App Component
└── Router Outlet
    └── Kanban Board Component (Main Page)
        ├── Header Component
        │   └── Logo, Logout Button, User Icon
        │
        ├── Kanban Column Component (×4)
        │   └── Task Card Component (multiple)
        │       └── Title, Project, Date, Actions
        │
        ├── Task Form Component (Modal)
        │   └── Title, Project, Description, Priority, Date, Status
        │
        ├── Confirm Dialog Component (Modal)
        │   └── Warning message, Cancel, Confirm buttons
        │
        └── Snackbar Component
            └── Notification messages (success/error/info/warning)
```

### Data Flow

```
User Action → Component → Service → LocalStorage
                ↓
         UI Update ← Signal Change
```

---

## User Guide

### Getting Started

1. **Start the application**
   ```bash
   cd NEWPROJECT
   npm install
   npm start
   ```

2. **Open browser** at `http://localhost:4200`

### Managing Tasks

#### Creating a Task
1. Click the **"+ NEW TASK"** button in the first column
2. Fill in the form:
   - **Title**: Task name (required)
   - **Project Name**: Associated project (required)
   - **Description**: Detailed description (optional)
   - **Priority**: Low, Medium, or High
   - **Due Date**: Deadline for the task
3. Click **"Create Task"**

#### Editing a Task
1. Click on any task card, OR
2. Hover over a task and click the **edit icon** (pencil)
3. Modify the fields
4. Click **"Save Changes"**

#### Deleting a Task
1. Hover over a task and click the **delete icon** (trash)
2. Confirm deletion in the dialog
3. Task is permanently removed

#### Moving Tasks (Drag & Drop)
1. Click and hold a task card
2. Drag it to another column or position
3. Release to drop
4. A notification confirms the move

### Kanban Columns

| Column | Status | Description |
|--------|--------|-------------|
| NEW TASK | `new` | Tasks just created |
| IN PROGRESS | `in-progress` | Tasks being worked on |
| COMPLETED | `completed` | Finished tasks |
| DELIVERED | `delivered` | Deployed/delivered tasks |

### Task Priority Colors
- 🔴 **High Priority**: Red left border
- 🟡 **Medium Priority**: Yellow left border
- 🟢 **Low Priority**: Green left border

---

## Technical Specifications

### Data Models

#### Task Interface
```typescript
interface Task {
  id: string;           // Unique identifier
  title: string;        // Task title
  description?: string; // Optional description
  projectName: string;  // Associated project
  priority: 'low' | 'medium' | 'high';
  status: TaskStatus;   // Current workflow stage
  dueDate: string;      // ISO date string
  createdAt: string;    // Creation timestamp
  updatedAt: string;    // Last update timestamp
}

type TaskStatus = 'new' | 'in-progress' | 'completed' | 'delivered';
```

#### KanbanColumn Interface
```typescript
interface KanbanColumn {
  id: string;           // Unique column ID
  title: string;        // Display title
  status: TaskStatus;   // Maps to task status
  color: string;        // Background color
}
```

### Services API

#### TaskService

| Method | Parameters | Returns | Description |
|--------|------------|---------|-------------|
| `getAllTasks()` | - | `Task[]` | Get all tasks |
| `getTasksByStatus(status)` | `TaskStatus` | `Task[]` | Filter by status |
| `getTaskById(id)` | `string` | `Task \| undefined` | Find single task |
| `createTask(taskData)` | `Partial<Task>` | `Task` | Create new task |
| `updateTask(id, updates)` | `string, Partial<Task>` | `Task \| null` | Update task |
| `deleteTask(id)` | `string` | `boolean` | Delete task |
| `moveTask(id, newStatus)` | `string, TaskStatus` | `Task \| null` | Move to column |
| `reorderTasks(status, from, to)` | `TaskStatus, number, number` | `void` | Reorder in column |
| `clearAllTasks()` | - | `void` | Remove all tasks |

#### NotificationService

| Method | Parameters | Description |
|--------|------------|-------------|
| `success(message, duration?)` | `string, number?` | Green notification |
| `error(message, duration?)` | `string, number?` | Red notification |
| `warning(message, duration?)` | `string, number?` | Yellow notification |
| `info(message, duration?)` | `string, number?` | Blue notification |
| `remove(id)` | `string` | Remove specific notification |
| `clearAll()` | - | Clear all notifications |

### LocalStorage

- **Key**: `kanban_tasks`
- **Format**: JSON array of Task objects
- **Persistence**: Automatic on every CRUD operation
- **Loading**: Automatic on service initialization

---

## Testing

### Running Tests
```bash
npm test
```

### Test Coverage

| Module | Test File | Tests |
|--------|-----------|-------|
| TaskService | `task.service.spec.ts` | CRUD, LocalStorage, filtering |
| NotificationService | `notification.service.spec.ts` | Show, remove, auto-dismiss |
| TaskCardComponent | `task-card.component.spec.ts` | Rendering, events |
| SnackbarComponent | `snackbar.component.spec.ts` | Display, styling, close |

### Test Categories

1. **Unit Tests**: Individual service/component testing
2. **Integration Tests**: Component interaction testing
3. **UI Tests**: Visual rendering verification

---

## Development

### Commands

| Command | Description |
|---------|-------------|
| `npm start` | Start dev server (localhost:4200) |
| `npm run build` | Production build |
| `npm test` | Run unit tests |
| `npm run watch` | Build with watch mode |

### Adding New Features

1. **New Component**: Create in `src/app/components/`
2. **New Service**: Create in `src/app/services/`
3. **New Page**: Create in `src/app/pages/`
4. **Export**: Add to respective `index.ts` barrel file

### Code Conventions

- **Angular Signals**: Use for reactive state
- **Standalone Components**: All components are standalone
- **Input/Output**: Use `input()` and `output()` functions
- **Dependency Injection**: Use `inject()` function
- **Comments**: JSDoc style comments for all public APIs

---

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

---

## Future Enhancements (Roadmap)

- [ ] User authentication
- [ ] Multiple boards support
- [ ] Task labels/tags
- [ ] Due date reminders
- [ ] Dark mode theme
- [ ] Export/Import tasks
- [ ] Team collaboration features

---

## Troubleshooting

### Common Issues

**Styles not loading?**
- Ensure Tailwind CSS is properly configured
- Check `postcss.config.js` and `tailwind.config.js`
- Restart the dev server

**LocalStorage not persisting?**
- Check browser incognito/private mode settings
- Verify localStorage quota not exceeded

**Drag-drop not working?**
- Ensure Angular CDK is installed: `npm install @angular/cdk`
- Check console for errors

---

## License

This project is part of an internship program. All rights reserved.

---

*Last Updated: February 2026*
