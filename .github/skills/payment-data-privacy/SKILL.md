---
name: payment-data-privacy
description: Review client-side payment demos for storage, logging, and network leaks.
---

# Payment-data privacy review

- Use dummy values only; never request real payment information.
- Keep payment fields in component memory and avoid URL, storage, analytics,
  logs, snapshots, thrown errors, and outbound requests.
- Inspect fetch, XMLHttpRequest, SDK/client calls, and event handlers that can
  transmit data.
- Clear sensitive fields when checkout completes or is explicitly abandoned.
- Test storage writes, console output, and supported request mechanisms.
- Keep user-facing text explicit that the flow is simulated and not a payment
  processor.
