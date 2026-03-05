-- Enums
DO $$ BEGIN
    CREATE TYPE status_category AS ENUM ('BACKLOG', 'TO_DO', 'IN_PROGRESS', 'DONE');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE priority AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'BLOCKER');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    avatar_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Ensure the default is set even if table was created by SQLAlchemy without it
ALTER TABLE users ALTER COLUMN id SET DEFAULT gen_random_uuid();

-- Dummy Users Data
INSERT INTO users (id, username, name, email, avatar_url) VALUES 
(DEFAULT, 'john_doe', 'John Doe', 'john@example.com', 'https://api.dicebear.com/7.x/avataaars/svg?seed=John'),
(DEFAULT, 'jane_smith', 'Jane Smith', 'jane@example.com', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jane'),
(DEFAULT, 'dev_mike', 'Mike Developer', 'mike@example.com', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Mike'),
(DEFAULT, 'product_manager', 'PM Sarah', 'sarah@example.com', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah'),
(DEFAULT, 'qa_lead', 'QA Alex', 'alex@example.com', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex')
ON CONFLICT (username) DO NOTHING;

-- Projects Table
CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    key VARCHAR(10) UNIQUE NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Ensure the default is set
ALTER TABLE projects ALTER COLUMN id SET DEFAULT gen_random_uuid();

-- Dummy Projects Data
INSERT INTO projects (id, name, key) VALUES 
(DEFAULT, 'Project Management System', 'PMS'),
(DEFAULT, 'E-Commerce Redesign', 'ECOMM'),
(DEFAULT, 'Mobile App Development', 'MOB'),
(DEFAULT, 'Cloud Migration Strategy', 'CLOUD'),
(DEFAULT, 'AI Integration Platform', 'AI')
ON CONFLICT (key) DO NOTHING;

-- Sprints Table
CREATE TABLE IF NOT EXISTS sprints (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL
);

-- Ensure the default is set
ALTER TABLE sprints ALTER COLUMN id SET DEFAULT gen_random_uuid();

-- Tasks Table
CREATE TABLE IF NOT EXISTS tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    short_id VARCHAR(20) NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    status status_category NOT NULL DEFAULT 'BACKLOG',
    priority priority NOT NULL DEFAULT 'MEDIUM',
    
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    reporter_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    assignee_id UUID REFERENCES users(id) ON DELETE SET NULL,
    sprint_id UUID REFERENCES sprints(id) ON DELETE SET NULL,
    
    estimate INTEGER,
    rank NUMERIC,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Ensure the default is set
ALTER TABLE tasks ALTER COLUMN id SET DEFAULT gen_random_uuid();

-- Update Trigger for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_tasks_updated_at ON tasks;
CREATE TRIGGER update_tasks_updated_at
BEFORE UPDATE ON tasks
FOR EACH ROW
EXECUTE PROCEDURE update_updated_at_column();
