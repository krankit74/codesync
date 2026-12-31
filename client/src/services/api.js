const BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:5000/api"
).replace(/\/+$/, "");

export async function apiRequest(path, options = {}) {
  let response;

  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...options,

      headers: {
        Accept: "application/json",

        ...(options.body
          ? { "Content-Type": "application/json" }
          : {}),

        ...options.headers,
      },
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;

    throw new Error(
      "Unable to connect to the CodeSync server."
    );
  }

  let result;

  try {
    result = await response.json();
  } catch {
    throw new Error("Invalid response from server.");
  }

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || `Request failed (${response.status})`
    );
  }

  return result.data;
}