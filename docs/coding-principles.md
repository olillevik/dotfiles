# Coding & Testing Principles

- Prefer deep modules (small interface, substantial implementation) over shallow wrappers or premature helper splitting.
- Test observable behavior through public interfaces; avoid mocking internal collaborators.
- Assert against independent expected values, never recomputed using the implementation's logic.
- For bug fixes, write a failing regression test before fixing when practical.
- Verify with the full test suite and typecheck before finishing.
