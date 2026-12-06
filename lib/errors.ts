/**
 * Safely extracts a user-facing error message from an unknown thrown value.
 * Eliminates `catch (err: any)` and avoids exposing raw internal objects to UI.
 */
export function getErrorMessage(
  error: unknown,
  fallback = "เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง",
): string {
  if (typeof error === "string" && error.trim()) {
    return error.trim();
  }

  if (error instanceof Error && error.message.trim()) {
    return error.message.trim();
  }

  if (error && typeof error === "object") {
    const maybeAxios = error as {
      response?: {
        data?: {
          message?: unknown;
          error?: string | { message?: unknown };
        };
      };
      message?: unknown;
    };

    const apiError = maybeAxios.response?.data?.error;
    if (typeof apiError === "string" && apiError.trim()) {
      return apiError.trim();
    }
    if (
      apiError &&
      typeof apiError === "object" &&
      typeof apiError.message === "string" &&
      apiError.message.trim()
    ) {
      return apiError.message.trim();
    }

    const apiMessage = maybeAxios.response?.data?.message;
    if (typeof apiMessage === "string" && apiMessage.trim()) {
      return apiMessage.trim();
    }

    if (typeof maybeAxios.message === "string" && maybeAxios.message.trim()) {
      return maybeAxios.message.trim();
    }
  }

  return fallback;
}
