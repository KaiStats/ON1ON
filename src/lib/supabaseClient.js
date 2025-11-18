import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://kbnmmxlmcnauhzgvxvsj.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imtibm1teGxtY25hdWh6Z3Z4dnNqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI1ODU2MTIsImV4cCI6MjA3ODE2MTYxMn0.pSJ-jyg6J0KgX-oQGgDLd21yCYgo6BoXZ6YFexMOla4';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
