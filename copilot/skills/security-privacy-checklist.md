# Skill — Security & Privacy Checklist (Client Apps)

## Sensitive data rules
- Do not log card numbers/CVV/expiry.
- Do not persist to local/session storage.
- Do not send over network.

## Review checklist
- Error messages do not echo sensitive values.
- Tests do not snapshot sensitive fields.
- Dependencies are unchanged unless necessary.
