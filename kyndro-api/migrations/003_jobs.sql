CREATE TABLE jobs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    external_id VARCHAR(255) NOT NULL,
    source VARCHAR(50) NOT NULL,
    apply_method VARCHAR(50) NOT NULL DEFAULT 'easy_apply',

    title VARCHAR(500) NOT NULL,
    company VARCHAR(255) NOT NULL,
    location VARCHAR(255),
    description TEXT NOT NULL,
    salary_min BIGINT,
    salary_max BIGINT,
    is_remote BOOLEAN NOT NULL DEFAULT false,
    requires_sponsorship BOOLEAN,

    apply_url TEXT NOT NULL,
    posted_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_jobs_external ON jobs(external_id, source);
CREATE INDEX idx_jobs_created ON jobs(created_at DESC);
CREATE INDEX idx_jobs_source ON jobs(source);
