import { API_BASE } from "./patient-api";

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("Failed to read image file."));
    reader.readAsDataURL(file);
  });
}

export async function uploadImageToImgbb(file: File): Promise<string> {
  const base64 = await fileToBase64(file);
  const res = await fetch(`${API_BASE}/api/v1/upload/image`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      image: base64,
      name: file.name,
    }),
  });

  const json = (await res.json()) as {
    success?: boolean;
    message?: string;
    data?: { url?: string };
  };

  if (!res.ok || !json.success || !json.data?.url) {
    throw new Error(json.message || "Failed to upload image.");
  }

  return json.data.url;
}
