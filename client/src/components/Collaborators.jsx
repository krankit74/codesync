import { useState } from "react";

function Collaborators() {
  const [users, setUsers] = useState([
    { id: 1, name: "Ankit" }
  ]);

  const [username, setUsername] = useState("");

  function addUser() {
    if (!username.trim()) return;

    const newUser = {
      id: crypto.randomUUID(),
      name: username.trim()
    };

    setUsers(prev => [...prev, newUser]);
    setUsername("");
  }

  function removeUser(id) {
    setUsers(prev =>
      prev.filter(user => user.id !== id)
    );
  }

  return (
    <main className="workspace">
      <h1>CodeSync</h1>

      <h2>Collaborators ({users.length})</h2>

      {users.map(user => (
        <div className="user" key={user.id}>
          <span>{user.name}</span>

          {user.id !== 1 && (
            <button onClick={() => removeUser(user.id)}>
              Remove
            </button>
          )}
        </div>
      ))}

      <div className="controls">
        <input
          type="text"
          placeholder="Enter username"
          value={username}
          onChange={e => setUsername(e.target.value)}
        />

        <button onClick={addUser}>
          Add User
        </button>
      </div>
    </main>
  );
}

export default Collaborators;