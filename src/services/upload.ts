export async function uploadFileToSignedUrl(
  fileUri: string,
  uploadUrl: string,
  contentType: string,
) {
  const source = await fetch(fileUri);
  const blob = await source.blob();

  const response = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': contentType,
      'x-ms-blob-type': 'BlockBlob',
    },
    body: blob,
  });

  if (!response.ok) {
    throw new Error(`Upload failed with status ${response.status}`);
  }
}
