import { Routes, Route } from "react-router";
import Navbar from "./components/common/Navbar";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Editor from "./pages/Editor";

function App() {
  return (
    <>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
<Route path="/editor/:roomId" element={<Editor />} />
        <Route
          path="*"
          element={<p className="p-10">Page not found</p>}
        />
      </Routes>
    </>
  );
}

export default App;