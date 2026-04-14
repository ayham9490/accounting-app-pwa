import CONFIG from './config.js';

const { createClient } = supabase;
const supabaseClient = createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);

export const db = {
    async getAccounts() {
        const { data, error } = await supabaseClient
            .from('accounts')
            .select('*')
            .order('account_number', { ascending: true });
        if (error) throw error;
        return data;
    },

    async addAccount(account) {
        const { data, error } = await supabaseClient
            .from('accounts')
            .insert([account])
            .select();
        if (error) throw error;
        return data[0];
    },

    async getTransactions() {
        const { data, error } = await supabaseClient
            .from('transactions')
            .select('*, accounts(account_name)')
            .order('created_at', { ascending: false });
        if (error) throw error;
        return data;
    },

    async addTransaction(transaction) {
        const { data, error } = await supabaseClient
            .from('transactions')
            .insert([transaction])
            .select();
        if (error) throw error;
        return data[0];
    },

    subscribeToChanges(table, callback) {
        return supabaseClient
            .channel(`public:${table}`)
            .on('postgres_changes', { event: '*', schema: 'public', table: table }, payload => {
                callback(payload);
            })
            .subscribe();
    }
};
