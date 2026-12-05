export function readBackup(): Promise<string | undefined> {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'application/json,.json';
  input.hidden = true;
  document.body.append(input);
  return new Promise((resolve, reject) => {
    input.addEventListener('change', () => {
      const file = input.files?.[0];
      input.remove();
      if (file) void file.text().then(resolve, reject);
      else resolve(undefined);
    }, { once: true });
    input.addEventListener('cancel', () => {
      input.remove();
      resolve(undefined);
    }, { once: true });
    input.click();
  });
}

export async function shareFile(name: string, contents: string | Uint8Array, mimeType: string) {
  const source = typeof contents === 'string' ? contents : new Uint8Array(contents);
  const url = URL.createObjectURL(new Blob([source], { type: mimeType }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
