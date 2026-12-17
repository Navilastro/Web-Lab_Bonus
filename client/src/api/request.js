export async function request(path, options = {}) {
  const { body, headers, ...rest } = options;

  const init = {
    ...rest,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  };

  const response = await fetch(path, init);

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const serverMessage = data?.error?.message;
    const error = new Error(serverMessage || `Request failed (${response.status})`);
    error.status = response.status;
    if (data?.error?.details) {
      error.details = data.error.details;
    }
    throw error;
  }

  return data;
}
