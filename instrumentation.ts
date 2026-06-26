export async function register() {
  // skip edge runtime / build workers
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;

  const { pushSchema } = await import('drizzle-kit/api');
  const { default: db } = await import('@/app/lib/db');
  const schema = await import('@/db/schema/auth');

  const { hasDataLoss, warnings, statementsToExecute, apply } = await pushSchema(
    schema,
    db,
  );

  if (statementsToExecute.length === 0) {
    console.log('[db] schema up to date, no migrations to apply');
    return;
  }

  if (warnings.length > 0) {
    for (const warning of warnings) console.warn(`[db] ${warning}`);
  }

  if (hasDataLoss) {
    console.error(
      '[db] schema push would cause data loss — refusing to apply automatically. ' +
        'Run `bun run db:push` manually to review.',
    );
    return;
  }

  console.log(`[db] applying ${statementsToExecute.length} schema statement(s)...`);
  await apply();
  console.log('[db] schema push complete');
}
