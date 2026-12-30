import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  'https://abcdxyz.supabase.co',
  'sb_publishable_xxxxxxxxx'
);
