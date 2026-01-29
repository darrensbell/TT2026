import { createClient } from '@supabase/supabase-js';

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_ANON_KEY: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

const SUPABASE_URL =
  (import.meta as unknown as ImportMeta).env?.VITE_SUPABASE_URL ||
  'https://peebofuxrdjjhlvhglmy.supabase.co';
const SUPABASE_KEY =
  (import.meta as unknown as ImportMeta).env?.VITE_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBlZWJvZnV4cmRqamhsdmhnbG15Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQwNTMxODgsImV4cCI6MjA2OTYyOTE4OH0.fjEEp99LcRZ8___7hFlmDDn28KQSHDOZ2hk47rhLdzM';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  db: {
    schema: 'dbce_sales',
  },
});
