-- Migration SQL: Add audit fields for runbook editing
-- Adds edited_by and edited_at columns to track when and by whom a runbook was last edited

ALTER TABLE generated_runbooks
ADD COLUMN edited_by VARCHAR(120) NULL,
ADD COLUMN edited_at DATETIME NULL;

-- Create index on edited_at for performance
CREATE INDEX idx_generated_runbooks_edited_at ON generated_runbooks(edited_at);

-- Create index on edited_by for auditing purposes
CREATE INDEX idx_generated_runbooks_edited_by ON generated_runbooks(edited_by);
