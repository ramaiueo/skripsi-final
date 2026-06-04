import axios from "axios";

export function extractApiMessage(err: unknown, fallback: string): string {
    if (!axios.isAxiosError(err)) {
        if (err instanceof Error && err.message.trim()) {
            return err.message;
        }
        return fallback;
    }

    const data = err.response?.data as
        | {
              message?: string | string[];
              error?: string;
              response?:
                  | { message?: string | string[]; error?: string }
                  | string;
          }
        | string
        | undefined;

    if (typeof data === "string" && data.trim()) {
        return data;
    }

    const pickMessage = (
        obj: { message?: string | string[]; error?: string } | undefined
    ): string | null => {
        if (!obj) return null;
        const message = obj.message;
        if (Array.isArray(message)) {
            const joined = message.join(", ").trim();
            return joined || null;
        }
        if (typeof message === "string" && message.trim()) {
            return message;
        }
        if (typeof obj.error === "string" && obj.error.trim()) {
            return obj.error;
        }
        return null;
    };

    if (data && typeof data === "object") {
        const direct = pickMessage(data);
        if (direct) return direct;

        const nested = data.response;
        if (typeof nested === "string" && nested.trim()) {
            return nested;
        }
        if (nested && typeof nested === "object") {
            const fromNested = pickMessage(nested);
            if (fromNested) return fromNested;
        }
    }

    if (err.response?.status === 404) {
        return fallback;
    }

    if (err.response?.status) {
        return `${fallback} (HTTP ${err.response.status})`;
    }

    if (err.message?.trim()) {
        return err.message;
    }

    return fallback;
}
