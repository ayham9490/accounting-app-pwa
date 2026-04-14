import { db } from './supabase.js';
import { ui } from './ui.js';

async function init() {
    try {
        const accounts = await db.getAccounts();
        ui.renderAccounts(accounts);

        const transactions = await db.getTransactions();
        ui.renderTransactions(transactions);

        // تفعيل التحديث المباشر (Realtime)
        db.subscribeToChanges('accounts', async () => {
            const updatedAccounts = await db.getAccounts();
            ui.renderAccounts(updatedAccounts);
        });

        db.subscribeToChanges('transactions', async () => {
            const updatedTransactions = await db.getTransactions();
            ui.renderTransactions(updatedTransactions);
        });

    } catch (error) {
        console.error('Error initializing app:', error);
    }
}

// إضافة حساب جديد
document.getElementById('account-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const account = {
        account_name: document.getElementById('account_name').value,
        account_number: document.getElementById('account_number').value,
        balance: 0
    };

    try {
        await db.addAccount(account);
        e.target.reset();
    } catch (error) {
        alert('خطأ في إضافة الحساب: ' + error.message);
    }
});

// إضافة عملية جديدة
document.getElementById('transaction-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const transaction = {
        account_id: document.getElementById('trans_account').value,
        description: document.getElementById('trans_desc').value,
        debit: parseFloat(document.getElementById('trans_debit').value) || 0,
        credit: parseFloat(document.getElementById('trans_credit').value) || 0,
        date: new Date().toISOString().split('T')[0]
    };

    try {
        await db.addTransaction(transaction);
        e.target.reset();
    } catch (error) {
        alert('خطأ في تسجيل العملية: ' + error.message);
    }
});

// مراقبة حالة الاتصال
window.addEventListener('online', () => ui.showOfflineBanner(false));
window.addEventListener('offline', () => ui.showOfflineBanner(true));

init();
