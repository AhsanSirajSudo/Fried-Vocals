
const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

async function checkResponse(response: Response) {
  if (!response.ok) {
    let message = "Something went wrong.";

    try {
      const data = await response.json();
      message = data.detail || message;
    } catch {
      // Keep default message if response isn't JSON.
    }

    throw new Error(message);
  }

  return response;
}

export async function uploadAudio(file: File) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_URL}/upload`, {
    method: "POST",
    body: formData,
  });

  return checkResponse(response).then((r) => r.json());
}

export async function normalizeAudio(audioId: string) {
  const response = await fetch(`${API_URL}/normalize/${audioId}`, {
    method: "POST",
  });

  return checkResponse(response).then((r) => r.json());
}

export async function separateAudio(audioId: string) {
  const response = await fetch(`${API_URL}/separate/${audioId}`, {
    method: "POST",
  });

  return checkResponse(response).then((r) => r.json());
}

export function getDownloadUrl(
  audioId: string,
  track: "vocals" | "instrumental"
) {
  return `${API_URL}/download/${audioId}/${track}`;
}
