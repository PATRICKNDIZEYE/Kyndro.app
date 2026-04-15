CREATE TABLE applications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,

    status VARCHAR(50) NOT NULL DEFAULT 'discovered',
    match_score DOUBLE PRECISION NOT NULL DEFAULT 0.0,

    tailored_resume_url TEXT,
    cover_letter TEXT,
    form_answers JSONB,

    submitted_at TIMESTAMPTZ,
    response_at TIMESTAMPTZ,
    interview_at TIMESTAMPTZ,
    platform_confirmation TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE(user_id, job_id)
);

CREATE INDEX idx_applications_user ON applications(user_id);
CREATE INDEX idx_applications_status ON applications(user_id, status);
CREATE INDEX idx_applications_submitted ON applications(user_id, submitted_at DESC);
