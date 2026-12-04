import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { LeadInput } from "@/lib/leads/schema";
import type { Region } from "@/lib/leads/score";

export type Lead = LeadInput & {
  id: string;
  createdAt: string;
  score: number;
  qualified: boolean;
  region: Region;
  reasons: string[];
};

export interface LeadStore {
  insert(lead: Lead): Promise<void>;
  list(): Promise<Lead[]>;
}

const memoryLeads: Lead[] = [];

export function createMemoryStore(seed: Lead[] = []): LeadStore {
  const leads = [...seed];
  return {
    async insert(lead) {
      leads.push(lead);
    },
    async list() {
      return [...leads].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },
  };
}

export const memoryStore: LeadStore = {
  async insert(lead) {
    memoryLeads.push(lead);
  },
  async list() {
    return [...memoryLeads].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
};

function readFileLeads(filePath: string): Lead[] {
  try {
    const parsed: unknown = JSON.parse(readFileSync(filePath, "utf8"));
    return Array.isArray(parsed) ? (parsed as Lead[]) : [];
  } catch {
    return [];
  }
}

function writeFileLeads(filePath: string, leads: Lead[]): void {
  mkdirSync(path.dirname(filePath), { recursive: true });
  const temporary = `${filePath}.tmp`;
  writeFileSync(temporary, JSON.stringify(leads.slice(-500), null, 2));
  renameSync(temporary, filePath);
}

export function createFileStore(filePath: string): LeadStore {
  return {
    async insert(lead) {
      try {
        const leads = readFileLeads(filePath);
        leads.push(lead);
        writeFileLeads(filePath, leads);
      } catch (error) {
        console.error("[atelier-morel] stockage fichier indisponible, repli mémoire", error);
        await memoryStore.insert(lead);
      }
    },
    async list() {
      try {
        const fromFile = readFileLeads(filePath);
        const fromMemory = await memoryStore.list();
        const seen = new Set(fromFile.map((lead) => lead.id));
        return [...fromFile, ...fromMemory.filter((lead) => !seen.has(lead.id))].sort((a, b) =>
          b.createdAt.localeCompare(a.createdAt),
        );
      } catch {
        return memoryStore.list();
      }
    },
  };
}

type LeadRow = {
  id: string;
  created_at: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  project_type: Lead["projectType"];
  budget: Lead["budget"];
  timeline: Lead["timeline"];
  location: string;
  plot_status: Lead["plotStatus"];
  score: number;
  qualified: boolean;
  region: Region;
  reasons: string[];
};

function toRow(lead: Lead): LeadRow {
  return {
    id: lead.id,
    created_at: lead.createdAt,
    name: lead.name,
    email: lead.email,
    phone: lead.phone,
    message: lead.message,
    project_type: lead.projectType,
    budget: lead.budget,
    timeline: lead.timeline,
    location: lead.location,
    plot_status: lead.plotStatus,
    score: lead.score,
    qualified: lead.qualified,
    region: lead.region,
    reasons: lead.reasons,
  };
}

function fromRow(row: LeadRow): Lead {
  return {
    id: row.id,
    createdAt: row.created_at,
    name: row.name,
    email: row.email,
    phone: row.phone ?? "",
    message: row.message ?? "",
    company: "",
    projectType: row.project_type,
    budget: row.budget,
    timeline: row.timeline,
    location: row.location,
    plotStatus: row.plot_status,
    score: row.score,
    qualified: row.qualified,
    region: row.region,
    reasons: row.reasons ?? [],
  };
}

export function createSupabaseStore(): LeadStore {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont requis.");

  const headers = {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
  };

  return {
    async insert(lead) {
      const response = await fetch(`${url}/rest/v1/leads`, {
        method: "POST",
        headers: { ...headers, Prefer: "return=minimal" },
        body: JSON.stringify(toRow(lead)),
      });
      if (!response.ok) throw new Error(`Supabase a répondu ${response.status}`);
    },
    async list() {
      const response = await fetch(`${url}/rest/v1/leads?select=*&order=created_at.desc`, { headers });
      if (!response.ok) throw new Error(`Supabase a répondu ${response.status}`);
      const rows = (await response.json()) as LeadRow[];
      return rows.map(fromRow);
    },
  };
}

export function createStoreFromEnv(): LeadStore {
  const mode = process.env.LEADS_STORE || (process.env.SUPABASE_URL ? "supabase" : "file");
  if (mode === "memory") return createMemoryStore();
  if (mode === "supabase") return createSupabaseStore();
  const override = process.env.LEADS_FILE;
  const filePath =
    override && !override.includes("..")
      ? path.join(/*turbopackIgnore: true*/ process.cwd(), override)
      : path.join(process.cwd(), "data", "leads.json");
  return createFileStore(filePath);
}

let singleton: LeadStore | null = null;

export function getLeadStore(): LeadStore {
  singleton ??= createStoreFromEnv();
  return singleton;
}
