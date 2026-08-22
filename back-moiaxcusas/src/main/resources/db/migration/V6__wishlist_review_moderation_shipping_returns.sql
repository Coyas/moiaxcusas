CREATE TABLE wishlist_items (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, product_id)
);

-- Existing reviews are grandfathered as already approved; new reviews default to
-- pending (false) at the application layer until an admin approves them.
ALTER TABLE reviews ADD COLUMN approved BOOLEAN NOT NULL DEFAULT TRUE;

ALTER TABLE orders ADD COLUMN tracking_number VARCHAR(100);
ALTER TABLE orders ADD COLUMN carrier VARCHAR(100);

CREATE TABLE return_requests (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id    UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    reason      TEXT NOT NULL,
    status      VARCHAR(50) NOT NULL DEFAULT 'REQUESTED',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    resolved_at TIMESTAMPTZ
);

CREATE INDEX idx_return_requests_order_id ON return_requests(order_id);
