ALTER TABLE public.comments
  DROP CONSTRAINT comments_state,
  ADD CONSTRAINT comments_state CHECK (
    (deleted_at IS NULL AND display_name IS NOT NULL AND body IS NOT NULL
      AND display_name = btrim(display_name, U&'\0009\000A\000B\000C\000D\0020\00A0\1680\2000\2001\2002\2003\2004\2005\2006\2007\2008\2009\200A\2028\2029\202F\205F\3000\FEFF')
      AND char_length(display_name) BETWEEN 1 AND 20
      AND char_length(btrim(body, U&'\0009\000A\000B\000C\000D\0020\00A0\1680\2000\2001\2002\2003\2004\2005\2006\2007\2008\2009\200A\2028\2029\202F\205F\3000\FEFF')) BETWEEN 1 AND 2000
      AND char_length(body) <= 2000)
    OR (deleted_at IS NOT NULL AND display_name IS NULL AND body IS NULL)
  );
