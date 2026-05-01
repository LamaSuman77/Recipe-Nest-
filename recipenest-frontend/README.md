# Recipe Nest Frontend

A modern React frontend for **Recipe Nest**, a recipe-sharing platform with role-based access for users, chefs, and admins.

This project includes authentication, recipe discovery, chef profiles, bookmarks, membership requests, and admin management screens.

## Features

- User authentication (register, login, protected routes)
- Browse recipes and view recipe details
- Chef profile pages and leaderboard
- Bookmark favorite recipes
- Membership request flow
- Role-based dashboards:
  - Chef dashboard
  - Admin dashboard
  - Admin user, category, and review management
- Global error boundary and user-friendly notifications

## Tech Stack

- **React 19**
- **Vite 8**
- **React Router DOM 7**
- **Axios**
- **React Hot Toast**
- **React Icons**
- **ESLint**

## Project Structure

```text
src/
  components/
    common/
    layout/
    recipe/
  context/
    AuthContext.jsx
    ThemeContext.jsx
  pages/
    Home/
    Login/
    Register/
    Recipes/
    RecipeDetail/
    AddRecipe/
    Bookmarks/
    Profile/
    ChefProfile/
    Leaderboard/
    MembershipRequest/
    chef/
    admin/
  services/
    api.js
    authService.js
    recipeService.js
    categoryService.js
    membershipService.js
    leaderboardService.js
    notificationService.js
    adminService.js
  utils/
    ProtectedRoute.jsx
```

## Getting Started

### 1) Prerequisites

- Node.js 18+ (recommended latest LTS)
- npm 9+
- Backend API running locally (default expected: `http://localhost:5000/api`)

### 2) Install dependencies

```bash
npm install
```

### 3) Run development server

```bash
npm run dev
```

Vite will print a local URL (usually `http://localhost:5173`).

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Create production build
- `npm run preview` - Preview production build locally
- `npm run lint` - Run ESLint checks

## Authentication and Roles

The app uses token-based authentication and stores:

- user info in `localStorage` key: `recipeNestUser`
- auth token in `localStorage` key: `recipeNestToken`

Protected pages are restricted based on user role:

- **User**: bookmarks, profile, membership request
- **Chef/Admin**: add recipe, chef dashboard
- **Admin**: admin dashboard, users, categories, reviews

## API Configuration

API client is configured in `src/services/api.js` with:

- base URL: `http://localhost:5000/api`
- automatic `Authorization: Bearer <token>` header via Axios interceptor

If your backend URL changes, update the base URL in `api.js`.

## Build for Production

```bash
npm run build
```

The production output will be generated in the `dist/` folder.

## Quality and Best Practices

- Keep services in `src/services/` for API logic
- Keep route/page UI in `src/pages/`
- Reuse components from `src/components/`
- Run lint checks before pushing code

## Future Improvements

- Move API base URL to environment variables
- Add unit and integration tests
- Add CI pipeline for lint/build checks
- Add loading skeletons and enhanced empty states

## License

This project is created for academic and learning purposes.
