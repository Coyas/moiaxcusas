ALTER TABLE users ADD COLUMN nif VARCHAR(20);

CREATE SEQUENCE invoice_number_seq START WITH 1 INCREMENT BY 1;

CREATE TABLE invoices (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id         UUID NOT NULL UNIQUE REFERENCES orders(id),
    number           VARCHAR(50) NOT NULL UNIQUE,
    issue_date       TIMESTAMP NOT NULL DEFAULT NOW(),
    net_amount       NUMERIC(12, 2) NOT NULL,
    tax_amount       NUMERIC(12, 2) NOT NULL,
    gross_amount     NUMERIC(12, 2) NOT NULL,
    tax_rate         NUMERIC(5, 2) NOT NULL DEFAULT 23.00,
    customer_name    VARCHAR(255) NOT NULL,
    customer_nif     VARCHAR(20),
    customer_address TEXT,
    status           VARCHAR(50) NOT NULL DEFAULT 'ISSUED',
    created_at       TIMESTAMP NOT NULL DEFAULT NOW()
);
