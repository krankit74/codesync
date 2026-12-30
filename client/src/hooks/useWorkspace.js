import { useState, useEffect } from "react";

const initialNodes = [
  {
    id: "src",
    name: "src",
    type: "folder",
    parentId: null,
  },
  {
    id: "app",
    name: "App.jsx",
    type: "file",
    parentId: "src",
    content: `function App() {
  return <h1>Hello CodeSync!</h1>;
}

export default App;`,
  },
  {
    id: "css",
    name: "index.css",
    type: "file",
    parentId: "src",
    content: "body {\n  margin: 0;\n}",
  },
  {
    id: "main",
    name: "main.jsx",
    type: "file",
    parentId: "src",
    content: `import { createRoot } from "react-dom/client";
import App from "./App";

createRoot(document.getElementById("root"))
  .render(<App />);`,
  },
];

function loadNodes(roomId) {
  try {
    const saved = JSON.parse(
      localStorage.getItem(`codesync-files-${roomId}`)
    );

    return Array.isArray(saved) ? saved : initialNodes;
  } catch {
    return initialNodes;
  }
}

function useWorkspace(roomId) {
  const [workspace, setWorkspace] = useState(() => {
    const nodes = loadNodes(roomId);
    const firstFile = nodes.find(node => node.type === "file");

    return {
      nodes,
      tabIds: firstFile ? [firstFile.id] : [],
      activeFile: firstFile?.id ?? null,
    };
  });

  const { nodes, tabIds, activeFile } = workspace;

  // Auto-save files
  useEffect(() => {
    try {
      localStorage.setItem(
        `codesync-files-${roomId}`,
        JSON.stringify(nodes)
      );
    } catch (error) {
      console.error("Unable to save workspace:", error);
    }
  }, [nodes, roomId]);

  function openFile(id) {
    setWorkspace(prev => ({
      ...prev,
      activeFile: id,
      tabIds: prev.tabIds.includes(id)
        ? prev.tabIds
        : [...prev.tabIds, id],
    }));
  }

  function closeTab(id) {
    setWorkspace(prev => {
      const remaining = prev.tabIds.filter(tab => tab !== id);

      return {
        ...prev,
        tabIds: remaining,
        activeFile:
          prev.activeFile === id
            ? remaining.at(-1) ?? null
            : prev.activeFile,
      };
    });
  }

  function updateFile(id, content) {
    setWorkspace(prev => ({
      ...prev,
      nodes: prev.nodes.map(node =>
        node.id === id ? { ...node, content } : node
      ),
    }));
  }

  function validateName(name, parentId, excludeId) {
    if (
      !name ||
      name === "." ||
      name === ".." ||
      name.includes("/") ||
      name.includes("\\")
    ) {
      alert("Invalid name.");
      return false;
    }

    const exists = nodes.some(node =>
      node.parentId === parentId &&
      node.id !== excludeId &&
      node.name.toLowerCase() === name.toLowerCase()
    );

    if (exists) {
      alert("A file or folder with this name already exists.");
      return false;
    }

    return true;
  }

  function createNode(type, parentId = null) {
    const input = prompt(`Enter ${type} name:`);

    if (input === null) return;

    const name = input.trim();

    if (!validateName(name, parentId)) return;

    const newNode = {
      id: crypto.randomUUID(),
      name,
      type,
      parentId,
      ...(type === "file" ? { content: "" } : {}),
    };

    setWorkspace(prev => ({
      ...prev,
      nodes: [...prev.nodes, newNode],
      tabIds:
        type === "file"
          ? [...prev.tabIds, newNode.id]
          : prev.tabIds,
      activeFile:
        type === "file" ? newNode.id : prev.activeFile,
    }));
  }

  function renameNode(id) {
    const node = nodes.find(item => item.id === id);

    if (!node) return;

    const input = prompt("Enter new name:", node.name);

    if (input === null) return;

    const name = input.trim();

    if (!validateName(name, node.parentId, id)) return;

    setWorkspace(prev => ({
      ...prev,
      nodes: prev.nodes.map(item =>
        item.id === id ? { ...item, name } : item
      ),
    }));
  }

  function deleteNode(id) {
    if (!confirm("Delete this item and all its contents?")) {
      return;
    }

    setWorkspace(prev => {
      const deleted = new Set();

      function collectChildren(nodeId) {
        deleted.add(nodeId);

        prev.nodes
          .filter(node => node.parentId === nodeId)
          .forEach(node => collectChildren(node.id));
      }

      collectChildren(id);

      const remainingTabs = prev.tabIds.filter(
        tab => !deleted.has(tab)
      );

      return {
        nodes: prev.nodes.filter(
          node => !deleted.has(node.id)
        ),
        tabIds: remainingTabs,
        activeFile: deleted.has(prev.activeFile)
          ? remainingTabs.at(-1) ?? null
          : prev.activeFile,
      };
    });
  }

  const currentFile = nodes.find(
    node => node.id === activeFile
  );

  const openTabs = tabIds
    .map(id => nodes.find(node => node.id === id))
    .filter(Boolean);

  return {
    nodes,
    currentFile,
    activeFile,
    openTabs,
    openFile,
    closeTab,
    updateFile,
    createNode,
    renameNode,
    deleteNode,
  };
}

export default useWorkspace;