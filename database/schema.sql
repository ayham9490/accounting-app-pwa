-- إنشاء جدول الحسابات
CREATE TABLE accounts (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    account_number TEXT UNIQUE NOT NULL,
    account_name TEXT NOT NULL,
    balance DECIMAL(15, 2) DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- إنشاء جدول العمليات (القيود المحاسبية)
CREATE TABLE transactions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    date DATE DEFAULT CURRENT_DATE NOT NULL,
    account_id UUID REFERENCES accounts(id) ON DELETE CASCADE,
    description TEXT,
    debit DECIMAL(15, 2) DEFAULT 0.00,
    credit DECIMAL(15, 2) DEFAULT 0.00,
    currency TEXT DEFAULT 'SAR',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- تفعيل Row Level Security (RLS)
ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- إنشاء سياسات الوصول (لأغراض العرض، سنسمح بالوصول العام في هذه المرحلة)
CREATE POLICY "Allow public read access on accounts" ON accounts FOR SELECT USING (true);
CREATE POLICY "Allow public insert access on accounts" ON accounts FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update access on accounts" ON accounts FOR UPDATE USING (true);

CREATE POLICY "Allow public read access on transactions" ON transactions FOR SELECT USING (true);
CREATE POLICY "Allow public insert access on transactions" ON transactions FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update access on transactions" ON transactions FOR UPDATE USING (true);

-- وظيفة لتحديث رصيد الحساب تلقائياً عند إضافة عملية
CREATE OR REPLACE FUNCTION update_account_balance()
RETURNS TRIGGER AS $$
BEGIN
    IF (TG_OP = 'INSERT') THEN
        UPDATE accounts
        SET balance = balance + NEW.debit - NEW.credit
        WHERE id = NEW.account_id;
    ELSIF (TG_OP = 'DELETE') THEN
        UPDATE accounts
        SET balance = balance - OLD.debit + OLD.credit
        WHERE id = OLD.account_id;
    ELSIF (TG_OP = 'UPDATE') THEN
        UPDATE accounts
        SET balance = balance - OLD.debit + OLD.credit + NEW.debit - NEW.credit
        WHERE id = NEW.account_id;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Trigger لتحديث الرصيد
CREATE TRIGGER trg_update_balance
AFTER INSERT OR UPDATE OR DELETE ON transactions
FOR EACH ROW EXECUTE FUNCTION update_account_balance();
