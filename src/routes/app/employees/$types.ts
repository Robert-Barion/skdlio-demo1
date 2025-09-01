import type { PageServerLoad as BasePageServerLoad } from '@sveltejs/kit';

export interface Employee {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  department?: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface PageData {
  employees: Employee[];
  error?: string;
}

export type PageServerLoad = BasePageServerLoad<PageData>;
