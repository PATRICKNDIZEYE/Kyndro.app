CREATE TABLE candidates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,

    current_title VARCHAR(255),
    seniority VARCHAR(50),
    years_experience INTEGER,

    hard_skills TEXT[] NOT NULL DEFAULT '{}',
    domains TEXT[] NOT NULL DEFAULT '{}',

    target_titles TEXT[] NOT NULL DEFAULT '{}',
    target_locations TEXT[] NOT NULL DEFAULT '{}',
    salary_floor BIGINT,
    open_to_remote BOOLEAN NOT NULL DEFAULT true,

    needs_sponsorship BOOLEAN NOT NULL DEFAULT false,
    excluded_companies TEXT[] NOT NULL DEFAULT '{}',
    excluded_industries TEXT[] NOT NULL DEFAULT '{}',

    daily_cap INTEGER NOT NULL DEFAULT 50,
    is_active BOOLEAN NOT NULL DEFAULT true,
    match_threshold DOUBLE PRECISION NOT NULL DEFAULT 0.6,

    resume_url TEXT,
    linkedin_url TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_candidates_user_id ON candidates(user_id);
CREATE INDEX idx_candidates_active ON candidates(is_active) WHERE is_active = true;
