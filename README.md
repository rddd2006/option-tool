# Jira Clone

Full-stack project management app with Slack-style chat. Built with Next.js 15, Hono, Appwrite, TypeScript.

## Quick Start

```bash
# 1. Install
npm install

# 2. Set up environment
cp .env.example .env.local
# Fill in your Appwrite credentials

# 3. Run
npm run dev
```

Open http://localhost:3000

**The dev server binds to `0.0.0.0` so both `localhost` AND `127.0.0.1` work — no connection refused.**

## Stack

- **Next.js 15.3.3** – App Router, server components, async params
- **Hono 4.7.11** – Edge-compatible API with type-safe RPC
- **Appwrite 14.x** – Auth, Database, Users API
- **TanStack Query 5.x** – Data fetching and caching
- **Tailwind CSS 4** – Styling
- **@hello-pangea/dnd** – Kanban drag and drop
- **Zustand** – Modal state management

## Features

- Auth (sign in / sign up / sign out)
- Workspaces (create, settings, delete, invite codes)  
- Projects (per workspace, sidebar navigation)
- Tasks – Kanban board (drag & drop) + List view
- Members (list, promote/demote, remove)
- Chat – Channels + Direct Messages (Slack-style)
- Dashboard home with stats

## Appwrite Collections Required

| Collection | Key Attributes |
|---|---|
| `workspaces` | name, userId, inviteCode |
| `members` | workspaceId*, userId*, role |
| `projects` | name, workspaceId* |
| `tasks` | name, status, workspaceId*, projectId*, assigneeId, dueDate, position |
| `channels` | name, workspaceId*, createdBy |
| `messages` | body, channelId*, userId, userName, workspaceId |
| `direct_messages` | body, senderId*, receiverId*, senderName, workspaceId* |

*Index required on these fields

## Environment Variables

```env
NEXT_PUBLIC_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
NEXT_PUBLIC_APPWRITE_PROJECT=
NEXT_PUBLIC_APPWRITE_DATABASE_ID=
NEXT_PUBLIC_APPWRITE_WORKSPACES_ID=workspaces
NEXT_PUBLIC_APPWRITE_MEMBERS_ID=members
NEXT_PUBLIC_APPWRITE_PROJECTS_ID=projects
NEXT_PUBLIC_APPWRITE_TASKS_ID=tasks
NEXT_PUBLIC_APPWRITE_STORAGE_ID=images
NEXT_PUBLIC_APPWRITE_CHANNELS_ID=channels
NEXT_PUBLIC_APPWRITE_MESSAGES_ID=messages
NEXT_PUBLIC_APPWRITE_DIRECT_MESSAGES_ID=direct_messages
NEXT_APPWRITE_KEY=          ← server-only, never NEXT_PUBLIC_
NEXT_PUBLIC_APP_URL=http://localhost:3000
```
