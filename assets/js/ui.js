export const ui = {
    renderAccounts(accounts) {
        const tbody = document.querySelector('#accounts-table tbody');
        const select = document.querySelector('#trans_account');
        
        tbody.innerHTML = '';
        select.innerHTML = '<option value="">اختر الحساب...</option>';

        accounts.forEach(acc => {
            const row = `
                <tr>
                    <td>${acc.account_number}</td>
                    <td>${acc.account_name}</td>
                    <td>${parseFloat(acc.balance).toFixed(2)}</td>
                    <td><button class="btn btn-danger" onclick="deleteAccount('${acc.id}')">حذف</button></td>
                </tr>
            `;
            tbody.innerHTML += row;

            const option = `<option value="${acc.id}">${acc.account_name} (${acc.account_number})</option>`;
            select.innerHTML += option;
        });

        this.updateStats(accounts);
    },

    renderTransactions(transactions) {
        const tbody = document.querySelector('#transactions-table tbody');
        tbody.innerHTML = '';

        transactions.forEach(t => {
            const row = `
                <tr>
                    <td>${new Date(t.date).toLocaleDateString('ar-SA')}</td>
                    <td>${t.accounts?.account_name || 'غير معروف'}</td>
                    <td>${t.description}</td>
                    <td>${parseFloat(t.debit).toFixed(2)}</td>
                    <td>${parseFloat(t.credit).toFixed(2)}</td>
                </tr>
            `;
            tbody.innerHTML += row;
        });
    },

    updateStats(accounts) {
        const totalAccounts = accounts.length;
        const totalBalance = accounts.reduce((sum, acc) => sum + parseFloat(acc.balance), 0);
        
        document.getElementById('total-accounts').textContent = totalAccounts;
        document.getElementById('total-balance').textContent = totalBalance.toFixed(2);
    },

    showOfflineBanner(isOffline) {
        const banner = document.getElementById('offline-banner');
        banner.style.display = isOffline ? 'block' : 'none';
    }
};
