# Project Overview

This is a full-stack web application for rent tracking. It consists of a .NET Core backend and a Next.js frontend.

## Backend (KiraTakipAPI)

The backend is an ASP.NET Core Web API project that provides a RESTful API for managing properties, tenants, contracts, and payments.

**Key Technologies:**

*   .NET 8
*   ASP.NET Core
*   Entity Framework Core
*   JWT for authentication
*   AutoMapper
*   SQL Server

**Project Structure:**

*   `KiraTakip.Core`: Contains the core domain entities, enums, and interfaces.
*   `KiraTakip.Application`: Contains the application logic, including services, DTOs, and interfaces.
*   `KiraTakip.Infrastructure`: Contains the infrastructure concerns, such as data access, repositories, and external service integrations.
*   `KiraTakipAPI`: The main API project, which contains the controllers and startup configuration.

**Building and Running:**

To run the backend, you will need the .NET 8 SDK installed.

1.  Navigate to the `KiraTakipAPI` directory.
2.  Run `dotnet restore` to install the dependencies.
3.  Run `dotnet run` to start the application.

The API will be available at `https://localhost:5001`. You can view the Swagger documentation at `https://localhost:5001/swagger`.

## Frontend (kiratakip_client)

The frontend is a Next.js application that provides the user interface for the rent tracking system.

**Key Technologies:**

*   Next.js
*   React
*   TypeScript
*   Tailwind CSS
*   Zustand for state management
*   React Hook Form for form handling
*   Zod for validation

**Building and Running:**

To run the frontend, you will need Node.js and npm installed.

1.  Navigate to the `kiratakip_client` directory.
2.  Run `npm install` to install the dependencies.
3.  Run `npm run dev` to start the development server.

The application will be available at `http://localhost:3000`.

**Development Conventions:**

*   The frontend uses Prettier for code formatting and ESLint for linting.
*   The backend follows the principles of Clean Architecture.
*   The API uses JWT for authentication. The token is passed in the `Authorization` header as a Bearer token.
*   The API uses a role-based authorization system. The available roles are `Admin`, `PropertyOwner`, and `Tenant`.
