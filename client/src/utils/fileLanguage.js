const languages = {
  js: "javascript",
  jsx: "javascript",
  ts: "typescript",
  tsx: "typescript",
  css: "css",
  html: "html",
  json: "json",
  py: "python",
  cpp: "cpp",
  java: "java",
  md: "markdown",
};

export function getFileLanguage(fileName) {
  const extension = fileName.split(".").pop().toLowerCase();

  return languages[extension] || "plaintext";
}