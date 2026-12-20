-- JobSathi: track whether the truth check actually ran for an application.
--
-- Before this, a failed truth-check call (e.g. the AI being unavailable)
-- was silently saved as "nothing flagged" — indistinguishable from a real
-- pass. That's unsafe: a user could trust unchecked, possibly-fabricated
-- content. Now every application explicitly records one of:
--   'passed'      - the truth check ran and found nothing unsupported
--   'flagged'     - the truth check ran and flagged something
--   'not_checked' - the truth check did not run (show a clear warning)

alter table public.applications
  add column if not exists truth_check_status text
    not null default 'not_checked'
    check (truth_check_status in ('passed', 'flagged', 'not_checked'));
