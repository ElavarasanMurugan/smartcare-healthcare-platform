import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL ||
  'https://qxvqmybwbvtjlmfgpatb.supabase.co';

const supabaseKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'sb_publishable_lafTNQOkJJvCtm7tMBYaNA_qZcS-5oj';

export const supabase = createClient(supabaseUrl, supabaseKey);
