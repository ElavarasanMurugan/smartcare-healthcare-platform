export class PortalException extends Error {
  constructor(message, code = 'PORTAL_ERROR', status = 400) {
    super(message);
    this.name = 'PortalException';
    this.code = code;
    this.status = status;
  }
}

export function handlePortalError(error, fallbackMessage = 'An unexpected error occurred.') {
  if (error instanceof PortalException) {
    return {
      ok: false,
      code: error.code,
      message: error.message,
    };
  }
  const msg = error?.message || error?.error_description || fallbackMessage;
  return {
    ok: false,
    code: error?.code || 'SUPABASE_OR_NETWORK_ERROR',
    message: msg,
  };
}
