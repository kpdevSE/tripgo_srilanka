import fs from "fs";
import path from "path";

const DB_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DB_DIR, "users.json");

function initDb() {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify([], null, 2), "utf-8");
  }
}

export interface UserDbModel {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  preferences: string[];
  savedFavorites: {
    destinations: string[];
    accommodations: string[];
    activities: string[];
  };
  emailAlerts: boolean;
  createdAt: string;
}

/**
 * Retrieves all registered users from the local JSON DB
 */
export function getUsers(): UserDbModel[] {
  initDb();
  try {
    const data = fs.readFileSync(DB_FILE, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}

/**
 * Saves the user list back to the local JSON DB
 */
export function saveUsers(users: UserDbModel[]): void {
  initDb();
  fs.writeFileSync(DB_FILE, JSON.stringify(users, null, 2), "utf-8");
}
