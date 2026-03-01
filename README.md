# Kanban Flow - Task Manager

A modern, web-based Kanban Task Manager with drag-and-drop functionality built with Angular 21, Tailwind CSS, and Angular CDK.

![Angular](https://img.shields.io/badge/Angular-21-red)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue)
![Tailwind](https://img.shields.io/badge/Tailwind-3.x-cyan)

## Features

- 📋 **Kanban Board**: Visual task management across 4 columns
- 🖱️ **Drag & Drop**: Move tasks between columns seamlessly
- 💾 **LocalStorage**: Automatic data persistence
- 🔔 **Notifications**: Real-time feedback with snackbars
- 📱 **Responsive**: Works on all screen sizes
- 🎨 **Modern UI**: Clean design with Tailwind CSS

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm start

# Open browser
http://localhost:4200
```

## Project Structure

```
src/app/
├── models/          # Task & Column interfaces
├── services/        # Business logic (TaskService, NotificationService)
├── components/      # Reusable UI components
└── pages/           # Full page components
```

## Commands

| Command | Description |
|---------|-------------|
| `npm start` | Start dev server |
| `npm run build` | Production build |
| `npm test` | Run unit tests |

## Documentation

For detailed documentation, see [DOCUMENTATION.md](./DOCUMENTATION.md).

---

*Built as an internship project using Angular 21*
