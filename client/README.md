# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.


## Tailwind & Frontend scaffold

This project has been extended with Tailwind CSS and a small app scaffold (login, dashboard, navbar).

Install dependencies and run the dev server:

```bash
cd client
npm install
npm run dev
```

Files added/updated:
- `postcss.config.cjs`
- `tailwind.config.cjs`
- `src/index.css` (updated to include Tailwind directives)
- `src/App.jsx`, `src/components/Navbar.jsx`, `src/pages/Login.jsx`, `src/pages/Dashboard.jsx`
- new directories and helpers:
  - `src/dashboards/` (role-specific dashboard components)
  - `src/services/api.js` (fetch wrapper for backend)
  - `src/hooks/useAuth.jsx` (auth context and hooks)
  - `src/components/ProtectedRoute.jsx` (route guard)

Next steps: implement real backend integration, expand pages for patients, appointments, prescriptions, AI assistance and analytics.

