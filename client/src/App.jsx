import { Routes, Route, Outlet } from "react-router";

import Navbar from "./components/common/Navbar";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Editor from "./pages/Editor";

function MainLayout() {
  return (
    <>
      <Navbar />
      <Outlet />
    </>
  );
}

function App() {
  return (
    <Routes>

      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />

        <Route
          path="/dashboard"
          element={<Dashboard />}
        />
      </Route>

      <Route
        path="/editor/:roomId"
        element={<Editor />}
      />

      <Route
        path="*"
        element={<p className="p-10">Page not found</p>}
      />

    </Routes>
  );
}

export default App;