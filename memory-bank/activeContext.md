# Active Context
Current focus: clear lint/type-check issues in client.
- map.tsx: GoogleMap props typing, route type mismatch, vehicleId guard.
- UnifiedVehicleAssignmentDialog.tsx: handleClose ordering for exhaustive deps.

Fixes applied:
- map.tsx now uses center/zoom props, imports CalculatedRoute from useRoutes, guards vehicleId set, aligns RouteDisplay types.
- UnifiedVehicleAssignmentDialog.tsx moves handleClose before handleAssignment to avoid use-before-declare while keeping deps.

Next: rerun `npm run lint` and `npm run type-check` to confirm clean.