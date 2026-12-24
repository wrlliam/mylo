-- The app now looks children's sessions up by hash. Hashing the ones that exist keeps every child signed in.
UPDATE "child_session" SET "token" = encode(sha256(convert_to("token", 'UTF8')), 'hex');
