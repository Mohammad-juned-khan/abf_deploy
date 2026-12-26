CREATE TABLE IF NOT EXISTS detections (
    id SERIAL PRIMARY KEY,
    camera VARCHAR(50) NOT NULL,
    location VARCHAR(100) NOT NULL,
    defect_count INTEGER NOT NULL,
    defects JSONB NOT NULL,
    max_confidence FLOAT NOT NULL,
    timestamp TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_detections_camera ON detections(camera);
CREATE INDEX IF NOT EXISTS idx_detections_timestamp ON detections(timestamp DESC);