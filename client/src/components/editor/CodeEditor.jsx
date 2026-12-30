import MonacoEditor from "@monaco-editor/react";
import { getFileLanguage } from "../../utils/fileLanguage";

const editorOptions = {
  fontSize: 14,
  fontFamily: "monospace",
  minimap: {
    enabled: false,
  },
  automaticLayout: true,
  lineNumbers: "on",
  tabSize: 2,
  wordWrap: "on",
  scrollBeyondLastLine: false,
  bracketPairColorization: {
    enabled: true,
  },
};

function CodeEditor({ roomId, file, onContentChange }) {
  return (
    <div className="absolute inset-0">

      <MonacoEditor
        height="100%"
        theme="vs-dark"

       path={`file:///codesync/${roomId}/${file.id}/${encodeURIComponent(file.name)}`}

        language={getFileLanguage(file.name)}

        value={file.content}

        onChange={value =>
          onContentChange(file.id, value ?? "")
        }

        saveViewState={true}

        options={editorOptions}

        loading={<p>Loading editor...</p>}
      />

    </div>
  );
}

export default CodeEditor;