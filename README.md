# FlowGrid

A modern, full-stack project management and team collaboration platform. Built with Next.js 15, Hono, Appwrite, and TypeScript for a seamless developer and team experience.

## Overview

FlowGrid is a comprehensive workspace-based project management tool that combines task organization, real-time team communication, and collaborative features. Whether you're managing a small team project or coordinating across multiple workspaces, FlowGrid provides the tools you need to stay organized and connected.

## Features

### Core Project Management
- **Workspaces** – Organize teams and projects with isolated workspaces
- **Projects** – Create and manage multiple projects within each workspace
- **Tasks** – Full task lifecycle management with:
  - Kanban board view with drag & drop support
  - List view for alternative task browsing
  - Customizable statuses (Backlog, To Do, In Progress, In Review, Done)
  - Task assignment, due dates, and descriptions
  - Task position/priority management

### Team Collaboration
- **Members Management** – Add team members, assign roles, and manage permissions
- **Team Chat** – Built-in communication with:
  - Workspace channels for team discussions
  - Direct messaging for private conversations
  - Real-time message delivery
- **Dashboard** – Overview of workspace stats and activity

### Authentication & Security
- User registration and sign-in
- Secure session management
- Workspace-level access control
- Invite codes for workspace invitations

## Quick Start

### Prerequisites
- Node.js 18+ and npm
- Appwrite account and server instance

### Installation

1. **Clone and install**
   ```bash
   git clone <repository-url>
   cd flowgrid
   npm install
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   
   Then update `.env.local` with your Appwrite credentials:
   ```env
   NEXT_PUBLIC_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
   NEXT_PUBLIC_APPWRITE_PROJECT=your_project_id
   NEXT_PUBLIC_APPWRITE_DATABASE_ID=your_database_id
   NEXT_APPWRITE_KEY=your_server_api_key
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

3. **Create Appwrite Collections**
   
   Set up the following collections in your Appwrite database:
   
   | Collection | Key Attributes | Indexes Required |
   |---|---|---|
   | `workspaces` | name, userId, inviteCode | userId |
   | `members` | workspaceId, userId, role | workspaceId, userId |
   | `projects` | name, workspaceId | workspaceId |
   | `tasks` | name, status, workspaceId, projectId, assigneeId, dueDate, position | workspaceId, projectId |
   | `channels` | name, workspaceId, createdBy | workspaceId |
   | `messages` | body, channelId, userId, userName, workspaceId | channelId, workspaceId |
   | `direct_messages` | body, senderId, receiverId, senderName, workspaceId | senderId, receiverId, workspaceId |

4. **Start development server**
   ```bash
   npm run dev
   ```
   
   Open [http://localhost:3000](http://localhost:3000) in your browser. The dev server binds to `0.0.0.0`, so both `localhost` and `127.0.0.1` work.

## Technology Stack

| Layer | Technologies |
|-------|---|
| **Frontend** | React 19, Next.js 15 (App Router, Server Components) |
| **Backend API** | Hono 4.7 (type-safe RPC) |
| **Database & Auth** | Appwrite 14.x |
| **State Management** | TanStack Query 5.x (server state), Zustand (UI state) |
| **UI Components** | Radix UI, Tailwind CSS 4 |
| **Drag & Drop** | @hello-pangea/dnd (Kanban board) |
| **Forms** | React Hook Form + Zod validation |
| **Notifications** | Sonner (toast library) |

## Project Structure

```
flowgrid/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Authentication pages
│   ├── (dashboard)/       # Main app workspace
│   ├── api/               # Backend API routes
│   └── layout.tsx         # Root layout
├── components/            # React components
│   ├── ui/               # Shadcn/Radix UI components
│   └── [feature]/        # Feature-specific components
├── features/             # Feature modules
│   ├── auth/            # Authentication logic
│   ├── chat/            # Chat functionality
│   ├── members/         # Team member management
│   ├── projects/        # Project management
│   ├── tasks/           # Task management
│   └── workspaces/      # Workspace management
├── lib/                 # Utilities and helpers
│   ├── appwrite.ts     # Appwrite client setup
│   ├── rpc.ts          # RPC client
│   └── utils.ts        # Helper functions
├── config.ts            # App configuration
└── package.json         # Dependencies
```

## Environment Variables Reference

```env
# Appwrite Configuration
NEXT_PUBLIC_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
NEXT_PUBLIC_APPWRITE_PROJECT=your_project_id
NEXT_PUBLIC_APPWRITE_DATABASE_ID=your_database_id

# Collection IDs
NEXT_PUBLIC_APPWRITE_WORKSPACES_ID=workspaces
NEXT_PUBLIC_APPWRITE_MEMBERS_ID=members
NEXT_PUBLIC_APPWRITE_PROJECTS_ID=projects
NEXT_PUBLIC_APPWRITE_TASKS_ID=tasks
NEXT_PUBLIC_APPWRITE_STORAGE_ID=images
NEXT_PUBLIC_APPWRITE_CHANNELS_ID=channels
NEXT_PUBLIC_APPWRITE_MESSAGES_ID=messages
NEXT_PUBLIC_APPWRITE_DIRECT_MESSAGES_ID=direct_messages

# Server-only (never prefix with NEXT_PUBLIC_)
NEXT_APPWRITE_KEY=your_server_api_key

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Available Scripts

```bash
# Development
npm run dev          # Start dev server (binds to 0.0.0.0)

# Production
npm run build        # Build for production
npm start            # Start production server

# Code Quality
npm run lint         # Run ESLint
```

## Development Workflow

### Creating a New Feature
1. Create a new folder in `features/[feature-name]`
2. Organize into: `api/`, `components/`, `hooks/`, `server/`, `schemas.ts`, `types.ts`
3. Add API routes in `api/` for client-side hooks
4. Define server logic in `server/`
5. Create React components in `components/`

### Adding a New Task Status
Edit the `TaskStatus` enum in [features/tasks/types.ts](features/tasks/types.ts) and update any UI components that display status options.

### Database Queries
- Use the Appwrite SDK via the client initialized in [lib/appwrite.ts](lib/appwrite.ts)
- For server-side operations, use the admin client with `NEXT_APPWRITE_KEY`
- Define server actions in feature `server/route.ts` files

## Support & Resources

- **Documentation** – Check the [project structure](#project-structure) and code comments for guidance
- **Appwrite Docs** – https://appwrite.io/docs
- **Next.js Docs** – https://nextjs.org/docs
- **Hono Docs** – https://hono.dev

## Contributing

Contributions are welcome! For major changes, please open an issue first to discuss proposed changes.

### Before Contributing
- Ensure code follows the existing style and structure
- Run `npm run lint` and fix any issues
- Test your changes locally before submitting

### Areas for Contribution
- Bug fixes and improvements
- Performance optimizations
- UI/UX enhancements
- Feature additions
- Documentation improvements

## License

This project is licensed under the MIT License. See the LICENSE file for details.

---

Built with ❤️ for teams that value organization and collaboration.
