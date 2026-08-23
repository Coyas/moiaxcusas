CREATE TABLE newsletter_subscribers (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email           VARCHAR(255) NOT NULL UNIQUE,
    active          BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    unsubscribed_at TIMESTAMPTZ
);

CREATE TABLE newsletter_campaigns (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subject          VARCHAR(255) NOT NULL,
    body             TEXT NOT NULL,
    recipient_count  INTEGER NOT NULL,
    sent_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE stock_notifications (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id  UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    email       VARCHAR(255) NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    notified_at TIMESTAMPTZ
);

CREATE INDEX idx_stock_notifications_product_id ON stock_notifications(product_id);

ALTER TABLE orders ADD COLUMN abandoned_reminder_sent_at TIMESTAMPTZ;
