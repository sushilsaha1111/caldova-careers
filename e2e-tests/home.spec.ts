import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Derive the expected posting count from the job content collection so this
// assertion stays correct as roles are added or removed.
const jobsDir = fileURLToPath(new URL('../src/content/jobs', import.meta.url));
const expectedRoleCount = readdirSync(jobsDir).filter((f) => f.endsWith('.md')).length;

test.describe('Open roles listing', () => {
    test('shows the roles grid with all postings', async ({ page }) => {
        await page.goto('/');
        await expect(page.getByRole('heading', { name: 'Open roles' })).toBeVisible();

        const grid = page.getByTestId('roles-grid');
        await expect(grid).toBeVisible();
        await expect(page.getByTestId('role-card')).toHaveCount(expectedRoleCount);
    });

    test('links through to a role detail page', async ({ page }) => {
        await page.goto('/');
        const firstCard = page.getByTestId('role-card').first();
        const title = await firstCard.getByTestId('role-title').textContent();
        await firstCard.click();
        await expect(page.getByTestId('role-detail-title')).toHaveText(title!.trim());
        await expect(page.getByTestId('apply-form')).toBeVisible();
    });

    test('filters postings by full-time and contract employment type', async ({ page }) => {
        await page.goto('/');
        const filter = page.getByTestId('employment-type-filter');

        await filter.selectOption('Full-time');
        await expect(page.locator('[data-testid="role-card"]:visible')).toHaveCount(13);
        await expect(page.locator('[data-testid="role-card"][data-employment-type="Contract"]:visible')).toHaveCount(0);

        await filter.selectOption('Contract');
        await expect(page.locator('[data-testid="role-card"]:visible')).toHaveCount(1);
        await expect(page.locator('[data-testid="role-card"]:visible').first()).toContainText('Contract');

        await filter.selectOption('All');
        await expect(page.getByTestId('role-card')).toHaveCount(expectedRoleCount);
    });

    test('filters postings by department', async ({ page }) => {
        await page.goto('/');
        const departmentFilter = page.getByTestId('department-filter');

        await departmentFilter.selectOption('Finance');
        await expect(page.locator('[data-testid="role-card"]:visible')).toHaveCount(2);
        await expect(page.locator('[data-testid="role-card"]:visible').first()).toContainText('Finance');

        await departmentFilter.selectOption('Procurement');
        await expect(page.locator('[data-testid="role-card"]:visible')).toHaveCount(1);
        await expect(page.locator('[data-testid="role-card"]:visible').first()).toContainText('Procurement');

        await departmentFilter.selectOption('All');
        await expect(page.getByTestId('role-card')).toHaveCount(expectedRoleCount);
    });

    test('filters postings by location', async ({ page }) => {
        await page.goto('/');
        const locationFilter = page.getByTestId('location-filter');

        await locationFilter.selectOption('Woodinville, WA, USA');
        await expect(page.locator('[data-testid="role-card"]:visible')).toHaveCount(3);
        await expect(page.locator('[data-testid="role-card"]:visible').first().getByTestId('role-location'))
            .toHaveText('Woodinville, WA, USA');

        await locationFilter.selectOption('All');
        await expect(page.getByTestId('role-card')).toHaveCount(expectedRoleCount);
    });

    test('combines employment type, department, and location filters', async ({ page }) => {
        await page.goto('/');
        await page.getByTestId('employment-type-filter').selectOption('Full-time');
        await page.getByTestId('department-filter').selectOption('Finance');
        await page.getByTestId('location-filter').selectOption('Woodinville, WA, USA');

        const visibleCards = page.locator('[data-testid="role-card"]:visible');
        await expect(visibleCards).toHaveCount(1);
        await expect(visibleCards.first()).toContainText('Full-time');
        await expect(visibleCards.first().getByTestId('role-location')).toHaveText('Woodinville, WA, USA');
    });

    for (const { title, location } of [
        { title: 'Senior Frontend Engineer', location: 'Remote (US & Canada)' },
        { title: 'Financial Analyst', location: 'Woodinville, WA, USA' },
    ]) {
        test(`shows ${title} location on role cards`, async ({ page }) => {
            await page.goto('/');
            const card = page.getByTestId('role-card').filter({
                has: page.getByRole('heading', { name: title, exact: true }),
            });

            await expect(card).toBeVisible();
            await expect(card.getByTestId('role-location')).toHaveText(location);
            await card.click();
            await expect(page.getByText(location, { exact: true })).toBeVisible();
        });
    }

    test('has no automatically detectable accessibility violations', async ({ page }) => {
        await page.goto('/');
        const results = await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa'])
            .analyze();
        expect(results.violations).toEqual([]);
    });
});
