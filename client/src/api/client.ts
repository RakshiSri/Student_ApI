import type {
  LoginResponse,
  RegistrationResponse,
  Student,
  StudentInput,
  StudentListResponse,
  StudentSort,
} from "../types";

const configuredApiBase = import.meta.env.VITE_API_BASE_URL?.trim();
const configuredBackendUrl = import.meta.env.VITE_BACKEND_URL?.trim().replace(/\/+$/, "");
const backendApiBase = configuredBackendUrl
  ? `${configuredBackendUrl}${/\/api$/i.test(configuredBackendUrl) ? "" : "/api"}`
  : "/api";
const API_BASE = (configuredApiBase || backendApiBase).replace(/\/+$/, "");
const ACCESS_TOKEN_KEY = "student-api.access-token";
const REFRESH_TOKEN_KEY = "student-api.refresh-token";

interface ApiErrorBody {
  message?: string;
}

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

function readStoredToken(key: string): string | null {
  return window.sessionStorage.getItem(key);
}

export function saveTokens(accessToken: string, refreshToken: string): void {
  window.sessionStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  window.sessionStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
}

export function clearTokens(): void {
  window.sessionStorage.removeItem(ACCESS_TOKEN_KEY);
  window.sessionStorage.removeItem(REFRESH_TOKEN_KEY);
}

export function hasAccessToken(): boolean {
  return Boolean(readStoredToken(ACCESS_TOKEN_KEY));
}

async function decodeResponse<T>(response: Response): Promise<T> {
  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  if (!text) {
    return undefined as T;
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    throw new ApiError("The server returned an unreadable response.", response.status);
  }
}

async function refreshAccessToken(): Promise<string> {
  const refreshToken = readStoredToken(REFRESH_TOKEN_KEY);
  if (!refreshToken) {
    throw new ApiError("Your session has expired. Please sign in again.", 401);
  }

  const response = await fetch(`${API_BASE}/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });
  const payload = await decodeResponse<{ accessToken?: string; message?: string }>(response);

  if (!response.ok || !payload.accessToken) {
    throw new ApiError(payload.message || "Your session has expired. Please sign in again.", response.status);
  }

  window.sessionStorage.setItem(ACCESS_TOKEN_KEY, payload.accessToken);
  return payload.accessToken;
}

let refreshInProgress: Promise<string> | null = null;

async function request<T>(
  path: string,
  init: RequestInit = {},
  options: { authenticated?: boolean; retryAfterRefresh?: boolean } = {},
): Promise<T> {
  const { authenticated = true, retryAfterRefresh = true } = options;
  const headers = new Headers(init.headers);

  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (authenticated) {
    const accessToken = readStoredToken(ACCESS_TOKEN_KEY);
    if (accessToken) {
      headers.set("Authorization", `Bearer ${accessToken}`);
    }
  }

  const response = await fetch(`${API_BASE}${path}`, { ...init, headers });

  if (response.status === 401 && authenticated && retryAfterRefresh) {
    let newAccessToken: string;
    try {
      refreshInProgress ??= refreshAccessToken().finally(() => {
        refreshInProgress = null;
      });
      newAccessToken = await refreshInProgress;
    } catch (error) {
      clearTokens();
      window.dispatchEvent(new Event("student-api:session-expired"));
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError("Your session has expired. Please sign in again.", 401);
    }

    const retryHeaders = new Headers(headers);
    retryHeaders.set("Authorization", `Bearer ${newAccessToken}`);
    return request<T>(
      path,
      { ...init, headers: retryHeaders },
      { authenticated, retryAfterRefresh: false },
    );
  }

  if (response.status === 401 && authenticated) {
    clearTokens();
    window.dispatchEvent(new Event("student-api:session-expired"));
  }

  const payload = await decodeResponse<T | ApiErrorBody>(response);
  if (!response.ok) {
    const message = (payload as ApiErrorBody | undefined)?.message;
    throw new ApiError(message || `Request failed with status ${response.status}.`, response.status);
  }

  return payload as T;
}

export const authApi = {
  async register(name: string, email: string, password: string): Promise<RegistrationResponse> {
    return request<RegistrationResponse>(
      "/auth/register",
      {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
      },
      { authenticated: false, retryAfterRefresh: false },
    );
  },

  async login(email: string, password: string): Promise<LoginResponse> {
    return request<LoginResponse>(
      "/auth/login",
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
      },
      { authenticated: false, retryAfterRefresh: false },
    );
  },
};

export const studentsApi = {
  list(page: number, limit: number, search: string, sort: StudentSort): Promise<StudentListResponse> {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });
    if (search) {
      params.set("search", search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    }
    if (sort === "marks") {
      params.set("sort", "marks");
    }
    return request<StudentListResponse>(`/students?${params.toString()}`);
  },

  create(student: StudentInput): Promise<{ success: boolean; id: string }> {
    return request("/students", {
      method: "POST",
      body: JSON.stringify(student),
    });
  },

  update(id: string, student: StudentInput): Promise<{ success: boolean; data: Student }> {
    return request(`/students/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(student),
    });
  },

  delete(id: string): Promise<void> {
    return request(`/students/${encodeURIComponent(id)}`, { method: "DELETE" });
  },
};
