import Navbar from "./components/common/Navbar";
import Collaborators from "./components/Collaborators";

function App() {
  return (
    <>
      <Navbar />

      <section id="collaborators">
        <Collaborators />
      </section>
    </>
  );
}

export default App;