CREATE TABLE order_status_history (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id   UUID        NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    status     VARCHAR(50) NOT NULL,
    changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_order_status_history_order_id ON order_status_history(order_id);

-- Backfill one history entry per existing order so older orders still show a timeline.
INSERT INTO order_status_history (order_id, status, changed_at)
SELECT id, status, created_at FROM orders;

-- Prevent a user from reviewing the same product twice at the DB level (app-level check alone
-- allows a race between two concurrent requests to insert duplicates).
ALTER TABLE reviews ADD CONSTRAINT uq_reviews_user_product UNIQUE (user_id, product_id);
