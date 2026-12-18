# Wallpaper Dashboard

A self-hosted, web-based desktop environment designed to replace the traditional Windows desktop with a fully customizable interactive interface.

The project combines an Angular frontend, a Node.js backend and a lightweight Windows companion application to provide a flexible desktop experience that can be hosted locally and displayed through applications such as [Lively Wallpaper](https://www.rocksdanister.com/lively/).

Instead of treating the desktop as a static background, Wallpaper Dashboard turns it into a configurable workspace where wallpapers, icons, shortcuts and folders can be organized and managed through a web interface.

## Key Features

- **Customizable Desktop Layouts** – Create and manage desktop configurations, organizing icons, shortcuts and folders into a personalized workspace.
- **Wallpaper Management** – Manage wallpapers and their associated settings through the dashboard.
- **Resolution-Aware Layouts** – Desktop configurations can be selected based on the current screen dimensions, allowing layouts to adapt to different display setups.
- **Multi-Monitor Support** – A dedicated Windows companion application detects display configuration changes, including resolution and monitor topology updates.
- **Real-Time Communication** – The Windows companion application uses Server-Sent Events (SSE) to notify the frontend about display changes.
- **Custom Actions** – Configure additional desktop actions to extend the functionality of the workspace.
- **Self-Hosted Architecture** – Frontend and backend are separated into independently buildable Docker images, making local deployment possible.

## Screenshots

### Desktop Overview

![Desktop Overview](screenshots/desktop-overview.png)

### Desktop Configuration

![Desktop Configuration](screenshots/desktop-editing.png)

### Context menu

![Settings](screenshots/context-menu.png)

## Architecture

The project is organized as a monorepo containing three main parts:

| Component      | Description                                                | Technology                   |
| -------------- | ---------------------------------------------------------- | ---------------------------- |
| Frontend       | Interactive desktop interface and configuration management | Angular, TypeScript, RxJS    |
| Backend        | REST API, data persistence and integrations                | Node.js, Express, TypeScript |
| Windows Client | Background application monitoring display changes          | C#, .NET, Windows Forms      |

A shared TypeScript module contains models and contracts used by both the frontend and backend, helping keep application data structures consistent across the two layers.

### Windows Resolution Agent

The companion Windows application runs in the background and monitors system display configuration changes.

It exposes a lightweight HTTP endpoint using Server-Sent Events (SSE), allowing connected frontend clients to receive updates whenever the screen configuration changes.

This makes it possible for the dashboard to react to changes in the display environment instead of relying exclusively on browser-level resize events.

## Tech Stack

**Frontend**

- Angular
- TypeScript
- RxJS
- Angular CDK
- SCSS

**Backend**

- Node.js
- Express.js
- TypeScript
- LowDB
- MQTT
- Sharp
- Zod

**Windows Client**

- C#
- .NET
- Windows Forms
- HTTP Listener
- Server-Sent Events

**Infrastructure**

- Docker
- Nginx

## Project Structure

```text
wallpaper-dashboard/
├── backend/       # Node.js / Express API
├── frontend/      # Angular application
├── pc_client/     # Windows companion application
└── shared/        # Shared TypeScript models and contracts
```

## Background

This project is the second iteration of an idea I had previously explored in two separate repositories.

For this version, I decided to rethink the overall structure and functionality rather than simply continue extending the original implementation.

The frontend and backend were brought together into a single monorepo, with shared models and a more deliberate separation of responsibilities. I also focused on making the application more adaptable to different display configurations and improving the overall usability of the desktop experience.

The project is primarily a personal development project and an opportunity to experiment with frontend architecture, system integration and building a self-hosted application that connects a web interface with the Windows environment.
