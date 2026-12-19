
const API_BASE = '/api/v1';

export async function uploadAvatarDirect(userId, file, accessToken) {
  const headers = {
    Authorization: `Bearer ${accessToken}`,
    'Content-Type': 'application/json',
  };

  // 1. Request a presigned URL from our backend
  const presignResponse = await fetch(
    `${API_BASE}/users/${userId}/avatar/presign`,
    {
      method: 'POST',
      headers,
      body: JSON.stringify({
        contentType: file.type,
        size: file.size,
      }),
    }
  );

  const presign = await presignResponse.json();

  if (!presignResponse.ok) {
    throw new Error(presign.detail || presign.message || 'Could not create upload URL');
  }

  // 2. Upload directly to S3
  const uploadResponse = await fetch(presign.data.url, {
    method: 'PUT',
    headers: {
      'Content-Type': file.type,
    },
    body: file,
  });

  if (!uploadResponse.ok) {
    throw new Error(`S3 upload failed: ${uploadResponse.status}`);
  }

  // 3. Confirm upload with our backend
  const completeResponse = await fetch(
    `${API_BASE}/users/${userId}/avatar/complete`,
    {
      method: 'POST',
      headers,
      body: JSON.stringify({
        key: presign.data.key,
      }),
    }
  );

  const result = await completeResponse.json();

  if (!completeResponse.ok) {
    throw new Error(result.detail || result.message || 'Could not complete avatar upload');
  }

  return result;
}

export async function uploadAvatarMultipart(userId, file, accessToken) {
  const form = new FormData();
  form.append('avatar', file);

  const response = await fetch(`${API_BASE}/users/${userId}/avatar`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    body: form,
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.detail || result.message || 'Avatar upload failed');
  }

  return result;
}
