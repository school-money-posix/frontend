const sizeFormat = new Intl.NumberFormat("pl-PL", { maximumFractionDigits: 1 });

export function formatFileSize(bytes: number) {
  const kilobytes = Math.ceil(bytes / 1024);
  return kilobytes < 1024
    ? `${kilobytes} KB`
    : `${sizeFormat.format(kilobytes / 1024)} MB`;
}

export async function uploadFile(url: string, file: File) {
  const res = await fetch(url, {
    method: "PUT",
    headers: { "Content-Type": file.type },
    body: file,
  });
  if (!res.ok) {
    throw res;
  }
}

export function saveFile(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}
