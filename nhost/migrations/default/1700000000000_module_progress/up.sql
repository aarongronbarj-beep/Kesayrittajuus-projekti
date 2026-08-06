-- Kurssin edistymisen seuranta: yksi rivi per (käyttäjä, moduuli).
-- module_id on Sanity-dokumentin _id (esim. "module-1"), ei viiteavainta.
CREATE TABLE public.module_progress (
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  module_id text NOT NULL,
  completed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, module_id)
);
