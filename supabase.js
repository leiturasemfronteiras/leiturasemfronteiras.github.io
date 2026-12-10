// Conexão do Leituras sem Fronteiras com o Supabase

const SUPABASE_URL = "https://yffhqupqqrzdymzncurr.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_BjqzxpmCKnEYs_fhTmp5OQ_5hyiveda";

window.supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

console.log("Conexão com Supabase preparada!");

