# Project rules

- Weekly training monitoring reads the canonical roster scoped to the signed-in professor, with paginated workout and history queries; never infer completion from delivery alone.
- Keep weekly per-student counting and overdue-day logic in `src/lib/weeklyTraining.ts` with tests, so both completion sources are deduplicated consistently.