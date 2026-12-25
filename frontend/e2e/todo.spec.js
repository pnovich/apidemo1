import { test, expect } from '@playwright/test';

test('creates, completes and deletes a todo through the backend', async ({ page }) => {
  const title = `E2E ${Date.now().toString(36)}`;
  await page.goto('/');
  await expect(page.getByText('Backend connected')).toBeVisible();

  await page.getByRole('textbox', { name: 'Add a todo' }).fill(title);
  const created = page.waitForResponse((response) =>
    response.url().endsWith('/api/todos') && response.request().method() === 'POST');
  await page.getByRole('button', { name: 'Add todo' }).click();
  const createResponse = await created;
  expect(createResponse.status()).toBe(201);
  const traceparent = createResponse.request().headers().traceparent;
  expect(traceparent).toMatch(/^00-[0-9a-f]{32}-[0-9a-f]{16}-01$/);
  expect(createResponse.headers()['x-trace-id']).toBe(traceparent.split('-')[1]);
  const todo = await createResponse.json();

  const item = page.getByRole('listitem').filter({ hasText: title });
  await expect(item).toBeVisible();
  const updated = page.waitForResponse((response) =>
    response.url().endsWith(`/api/todos/${todo.id}`) && response.request().method() === 'PUT');
  await item.getByRole('checkbox').click();
  expect((await updated).status()).toBe(200);
  await expect(item.getByRole('checkbox')).toBeChecked();

  await page.reload();
  await expect(page.getByText('Backend connected')).toBeVisible();
  await expect(item.getByRole('checkbox')).toBeChecked();

  const deleted = page.waitForResponse((response) =>
    response.url().endsWith(`/api/todos/${todo.id}`) && response.request().method() === 'DELETE');
  await item.getByRole('button', { name: `Delete ${title}` }).click();
  expect((await deleted).status()).toBe(204);
  await expect(item).toHaveCount(0);
});
