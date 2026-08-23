CREATE TABLE shipments (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id        UUID NOT NULL UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
    carrier         VARCHAR(20) NOT NULL,
    status          VARCHAR(20) NOT NULL DEFAULT 'DISPATCHED',
    tracking_number VARCHAR(100),
    tracking_url    VARCHAR(500),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    dispatched_at   TIMESTAMPTZ,
    delivered_at    TIMESTAMPTZ
);

CREATE INDEX idx_shipments_status ON shipments(status);

-- Formalize the ad-hoc tracking_number/carrier that already lived on orders into proper
-- Shipment rows, so orders already SHIPPED/DELIVERED keep their tracking history.
INSERT INTO shipments (order_id, carrier, status, tracking_number, dispatched_at, delivered_at)
SELECT id, 'MANUAL',
       CASE WHEN status = 'DELIVERED' THEN 'DELIVERED' ELSE 'DISPATCHED' END,
       tracking_number,
       created_at,
       CASE WHEN status = 'DELIVERED' THEN created_at END
FROM orders
WHERE status IN ('SHIPPED', 'DELIVERED');

ALTER TABLE orders DROP COLUMN tracking_number;
ALTER TABLE orders DROP COLUMN carrier;
