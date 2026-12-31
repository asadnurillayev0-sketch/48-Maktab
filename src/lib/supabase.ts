import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://syfhlqmabxtgcmonotcf.supabase.co'
const supabaseKey = 'sb_publishable_e93eqDEOTFkTwWN1AElwEg_zPJ3YFfY'

export const supabase = createClient(supabaseUrl, supabaseKey)