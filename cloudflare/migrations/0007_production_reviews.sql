-- Append-only Chairman review decisions. Production jobs and private assets stay immutable.
CREATE TABLE IF NOT EXISTS production_review_events (
  id TEXT PRIMARY KEY,
  job_id TEXT NOT NULL REFERENCES production_jobs(id),
  decision TEXT NOT NULL CHECK(decision IN ('approved_for_transfer','rejected')),
  target TEXT NOT NULL CHECK(target = 'adobe'),
  category INTEGER CHECK(category BETWEEN 1 AND 21),
  reason_code TEXT NOT NULL CHECK(reason_code IN (
    'approved_after_manual_review','resolution_insufficient','quality_not_sufficient',
    'visible_text_or_mark','uncertain_subject','geometry_defect','concept_mismatch',
    'rights_not_cleared','category_not_supported','commercial_use_case_unvalidated',
    'duplicate_or_unneeded'
  )),
  created_at TEXT NOT NULL,
  reviewer_role TEXT NOT NULL CHECK(reviewer_role = 'chairman'),
  quality_confirmed INTEGER NOT NULL CHECK(quality_confirmed IN (0,1)),
  rights_confirmed INTEGER NOT NULL CHECK(rights_confirmed IN (0,1)),
  ai_disclosure_confirmed INTEGER NOT NULL CHECK(ai_disclosure_confirmed IN (0,1)),
  CHECK(
    (decision = 'approved_for_transfer' AND category IS NOT NULL
      AND reason_code = 'approved_after_manual_review'
      AND quality_confirmed = 1 AND rights_confirmed = 1 AND ai_disclosure_confirmed = 1)
    OR
    (decision = 'rejected' AND category IS NULL
      AND reason_code <> 'approved_after_manual_review'
      AND quality_confirmed = 0 AND rights_confirmed = 0 AND ai_disclosure_confirmed = 0)
  )
);
CREATE UNIQUE INDEX IF NOT EXISTS production_one_terminal_review
  ON production_review_events(job_id);
CREATE INDEX IF NOT EXISTS production_reviews_created
  ON production_review_events(created_at);
