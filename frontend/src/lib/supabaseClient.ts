// frontend/src/lib/supabaseClient.ts
import { createClient } from '@supabase/supabase-js'

const supabaseUrl    = 'https://wxkazgonguvejpirjykk.supabase.co'!
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind4a2F6Z29uZ3V2ZWpwaXJqeWtrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTI0ODk4NTMsImV4cCI6MjA2ODA2NTg1M30.aNtDwI28UDhA_7-EyCQHrcG95NXmwTt8YKurERFcYyw"!


export const supabase = createClient(supabaseUrl, supabaseAnonKey)
