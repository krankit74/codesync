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
  <main className="max-w-xl mx-auto mt-16 p-6">
    <h1 className="text-4xl font-bold text-lime-400">
      CodeSync
    </h1>

    <h2 className="text-lg text-zinc-400 mt-4 mb-6">
      Collaborators ({users.length})
    </h2>

    {users.map(user => (
      <div
        key={user.id}
        className="flex items-center justify-between
                   bg-zinc-800 p-4 rounded-lg mb-3"
      >
        <span>{user.name}</span>

        {user.id !== 1 && (
          <button
            onClick={() => removeUser(user.id)}
            className="text-red-400 hover:text-red-300
                       cursor-pointer"
          >
            Remove
          </button>
        )}
      </div>
    ))}

    <div className="flex gap-3 mt-6">
      <input
        type="text"
        placeholder="Enter username"
        value={username}
        onChange={e => setUsername(e.target.value)}
        className="min-w-0 flex-1 rounded-lg
                   bg-zinc-800 border border-zinc-700 p-3
                   outline-none focus:border-lime-400"
      />

      <button
        onClick={addUser}
        className="bg-lime-400 text-black font-medium
                   px-5 rounded-lg hover:bg-lime-300
                   cursor-pointer"
      >
        Add User
      </button>
    </div>
  </main>
);
}

export default Collaborators;