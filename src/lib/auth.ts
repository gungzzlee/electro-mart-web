export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  createdAt: string;
}

export interface AuthResult {
  ok: boolean;
  user?: UserProfile;
  error?: string;
  fieldErrors?: Partial<Record<"name" | "email" | "phone" | "password" | "confirmPassword" | "oldPassword", string>>;
}

const USERS_KEY = "gungmart_users_v1";
const SESSION_KEY = "gungmart_session_v1";
export const AUTH_CHANGE_EVENT = "gungmart:auth-change";

export const DEMO_ACCOUNT = {
  id: "usr-demo-01",
  name: "Andi Pratama",
  email: "andi@gungmart.id",
  phone: "081234567890",
  createdAt: "2026-10-15T08:00:00.000Z",
} as const;

export const DEMO_PASSWORD = "demo12345";

// Memory-only verifier map for newly registered / updated passwords in the current tab
// so passwords are never persisted to browser storage.
const memoryCredentials = new Map<string, string>([
  [DEMO_ACCOUNT.email.toLowerCase(), DEMO_PASSWORD],
]);

function delay(ms = 350): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readStoredUsers(): UserProfile[] {
  if (typeof window === "undefined") return [DEMO_ACCOUNT];
  try {
    const raw = window.localStorage.getItem(USERS_KEY);
    if (!raw) {
      const seed: UserProfile[] = [{ ...DEMO_ACCOUNT }];
      window.localStorage.setItem(USERS_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [{ ...DEMO_ACCOUNT }];
    const hasDemo = parsed.some((u) => u?.id === DEMO_ACCOUNT.id);
    if (!hasDemo) {
      const updated = [{ ...DEMO_ACCOUNT }, ...parsed];
      window.localStorage.setItem(USERS_KEY, JSON.stringify(updated));
      return updated;
    }
    return parsed;
  } catch {
    return [{ ...DEMO_ACCOUNT }];
  }
}

function writeStoredUsers(users: UserProfile[]): void {
  if (typeof window === "undefined") return;
  // Strip any accidental password property before persisting
  const sanitized = users.map(({ id, name, email, phone, createdAt }) => ({
    id,
    name,
    email,
    phone,
    createdAt,
  }));
  window.localStorage.setItem(USERS_KEY, JSON.stringify(sanitized));
}

function saveSession(user: UserProfile | null): void {
  if (typeof window === "undefined") return;
  if (!user) {
    window.localStorage.removeItem(SESSION_KEY);
  } else {
    const sanitized: UserProfile = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      createdAt: user.createdAt,
    };
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(sanitized));
  }
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function sanitizeRedirect(raw: string | null | undefined): string {
  if (!raw) return "/";
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return "/";
  }
  return trimmed;
}

export function getUser(): UserProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const sessionUser = JSON.parse(raw) as UserProfile;
    if (!sessionUser?.id || !sessionUser?.email) return null;
    const users = readStoredUsers();
    return users.find((u) => u.id === sessionUser.id) ?? sessionUser;
  } catch {
    return null;
  }
}

export async function login(input: {
  email: string;
  password: string;
}): Promise<AuthResult> {
  const email = input.email.trim();
  const password = input.password;
  const fieldErrors: AuthResult["fieldErrors"] = {};

  if (!email) {
    fieldErrors.email = "Email wajib diisi.";
  } else if (!isValidEmail(email)) {
    fieldErrors.email = "Format email tidak valid.";
  }

  if (!password) {
    fieldErrors.password = "Kata sandi wajib diisi.";
  } else if (password.length < 8) {
    fieldErrors.password = "Kata sandi minimal 8 karakter.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, fieldErrors };
  }

  await delay(400);

  const users = readStoredUsers();
  const normalizedEmail = email.toLowerCase();
  const found = users.find((u) => u.email.toLowerCase() === normalizedEmail);

  if (!found) {
    return {
      ok: false,
      error: "Email atau kata sandi salah.",
    };
  }

  const expectedInMemory = memoryCredentials.get(normalizedEmail);
  if (expectedInMemory !== undefined && expectedInMemory !== password) {
    return {
      ok: false,
      error: "Email atau kata sandi salah.",
    };
  }

  if (normalizedEmail === DEMO_ACCOUNT.email.toLowerCase() && password !== DEMO_PASSWORD) {
    return {
      ok: false,
      error: "Email atau kata sandi salah.",
    };
  }

  saveSession(found);
  return { ok: true, user: found };
}

export async function register(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}): Promise<AuthResult> {
  const name = input.name.trim();
  const email = input.email.trim();
  const phone = input.phone.trim();
  const password = input.password;
  const confirmPassword = input.confirmPassword;

  const fieldErrors: AuthResult["fieldErrors"] = {};

  if (!name) {
    fieldErrors.name = "Nama lengkap wajib diisi.";
  }
  if (!email) {
    fieldErrors.email = "Email wajib diisi.";
  } else if (!isValidEmail(email)) {
    fieldErrors.email = "Format email tidak valid.";
  }
  if (!phone) {
    fieldErrors.phone = "Nomor HP wajib diisi.";
  } else if (!/^[0-9+\s-]{9,16}$/.test(phone)) {
    fieldErrors.phone = "Masukkan nomor HP yang valid.";
  }
  if (!password) {
    fieldErrors.password = "Kata sandi wajib diisi.";
  } else if (password.length < 8) {
    fieldErrors.password = "Kata sandi minimal 8 karakter.";
  }
  if (!confirmPassword) {
    fieldErrors.confirmPassword = "Konfirmasi kata sandi wajib diisi.";
  } else if (confirmPassword !== password) {
    fieldErrors.confirmPassword = "Konfirmasi kata sandi harus sama.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, fieldErrors };
  }

  await delay(450);

  const users = readStoredUsers();
  const normalizedEmail = email.toLowerCase();
  if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    return {
      ok: false,
      fieldErrors: {
        email: "Email sudah terdaftar.",
      },
    };
  }

  const newUser: UserProfile = {
    id: `usr-${Date.now()}`,
    name,
    email,
    phone,
    createdAt: new Date().toISOString(),
  };

  memoryCredentials.set(normalizedEmail, password);
  writeStoredUsers([newUser, ...users]);
  saveSession(newUser);
  return { ok: true, user: newUser };
}

export function logout(): void {
  saveSession(null);
}

export async function updateProfile(
  userId: string,
  input: { name: string; phone: string }
): Promise<AuthResult> {
  const name = input.name.trim();
  const phone = input.phone.trim();
  const fieldErrors: AuthResult["fieldErrors"] = {};

  if (!name) {
    fieldErrors.name = "Nama lengkap wajib diisi.";
  }
  if (!phone) {
    fieldErrors.phone = "Nomor HP wajib diisi.";
  } else if (!/^[0-9+\s-]{9,16}$/.test(phone)) {
    fieldErrors.phone = "Masukkan nomor HP yang valid.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, fieldErrors };
  }

  await delay(350);

  const users = readStoredUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) {
    return { ok: false, error: "Akun tidak ditemukan." };
  }

  const updated: UserProfile = {
    ...users[idx],
    name,
    phone,
  };
  users[idx] = updated;
  writeStoredUsers(users);
  saveSession(updated);
  return { ok: true, user: updated };
}

export async function changePassword(
  userId: string,
  input: { oldPassword: string; newPassword: string; confirmPassword: string }
): Promise<AuthResult> {
  const fieldErrors: AuthResult["fieldErrors"] = {};

  if (!input.oldPassword) {
    fieldErrors.oldPassword = "Kata sandi lama wajib diisi.";
  }
  if (!input.newPassword) {
    fieldErrors.password = "Kata sandi baru wajib diisi.";
  } else if (input.newPassword.length < 8) {
    fieldErrors.password = "Kata sandi baru minimal 8 karakter.";
  }
  if (!input.confirmPassword) {
    fieldErrors.confirmPassword = "Konfirmasi kata sandi wajib diisi.";
  } else if (input.confirmPassword !== input.newPassword) {
    fieldErrors.confirmPassword = "Konfirmasi kata sandi harus sama.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, fieldErrors };
  }

  await delay(400);

  const users = readStoredUsers();
  const user = users.find((u) => u.id === userId);
  if (!user) {
    return { ok: false, error: "Akun tidak ditemukan." };
  }

  const normalizedEmail = user.email.toLowerCase();
  const known = memoryCredentials.get(normalizedEmail);
  if (known !== undefined && known !== input.oldPassword) {
    return {
      ok: false,
      fieldErrors: {
        oldPassword: "Kata sandi lama tidak sesuai.",
      },
    };
  }

  memoryCredentials.set(normalizedEmail, input.newPassword);
  return { ok: true, user };
}
