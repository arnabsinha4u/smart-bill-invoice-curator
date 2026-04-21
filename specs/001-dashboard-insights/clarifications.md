# Clarifications: Dashboard Insights

- Dashboard metrics are derived from the invoice dataset already loaded into the client provider, not from a separate analytics service.
- “Current month” is based on invoice dates in the dataset rather than upload timestamps.
- The MVP uses static insight copy plus live counts; no charting library is introduced.
- No authentication state is modeled in this build, so the dashboard assumes a single finance workspace context.
