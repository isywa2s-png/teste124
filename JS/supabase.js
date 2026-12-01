
/* =========================================================
   FIFA WORLD FOOTBALL
   SUPABASE.JS - NOVO PROJETO
   Desenvolvido por Lemos
   ========================================================= */

const SUPABASE_URL = 'https://wsodenwnrjagggmbtttk.supabase.co';

const SUPABASE_PUBLISHABLE_KEY =
    'sb_publishable_cW2Z7kJ0MszjbJcXZAnUAg_G3-E5zaJ';

try {
    if (
        !window.supabase ||
        typeof window.supabase.createClient !== 'function'
    ) {
        throw new Error(
            'A biblioteca do Supabase não foi carregada.'
        );
    }

    window.supabaseClient = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_PUBLISHABLE_KEY,
        {
            auth: {
                persistSession: true,
                autoRefreshToken: true,
                detectSessionInUrl: true
            }
        }
    );

    console.log('Cliente do novo Supabase inicializado!');

} catch (error) {
    window.supabaseClient = null;

    console.error(
        'Erro ao inicializar o Supabase:',
        error
    );
}
