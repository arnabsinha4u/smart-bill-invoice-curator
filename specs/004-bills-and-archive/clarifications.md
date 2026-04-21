# Clarifications: Bills and Archive

- Bills and archive are separated by the `archived` boolean, not by separate tables.
- CSV export is generated client-side from the currently visible filtered archive rows.
- Search is intentionally local and uses deferred input rather than a remote search service.
- The archive view can contain `Draft` records if they were intentionally archived before full verification in a future iteration, but the current implementation primarily archives verified records.
