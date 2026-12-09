/**
 * Pure, side-effect-free helpers for working with job postings.
 *
 * These operate on plain `Job[]` arrays (already loaded from the content
 * collection by the calling page) so they can be unit tested without the Astro
 * content runtime or a database.
 */
import type { Job } from '../types/job';

/** Return jobs sorted by posted date, newest first (does not mutate input). */
export function sortByNewest(jobs: Job[]): Job[] {
    return [...jobs].sort(
        (a, b) => new Date(b.postedDate).getTime() - new Date(a.postedDate).getTime(),
    );
}

/**
 * Format an ISO-8601 date as a human-readable posted date,
 * e.g. "January 5, 2027". Falls back to the raw value if unparseable.
 */
export function formatPostedDate(iso: string): string {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) {
        return iso;
    }
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZone: 'UTC',
    });
}

/** Filter jobs by employment type. "All" returns every posting. */
export function filterByEmploymentType(
    jobs: Job[],
    employmentType: 'All' | Job['type'],
): Job[] {
    if (employmentType === 'All') {
        return [...jobs];
    }
    return jobs.filter((job) => job.type === employmentType);
}

/** Return unique departments in alphabetical order. */
export function getDepartments(jobs: Job[]): string[] {
    return [...new Set(jobs.map((job) => job.department))].sort((a, b) =>
        a.localeCompare(b),
    );
}

/** Return unique locations in alphabetical order. */
export function getLocations(jobs: Job[]): string[] {
    return [...new Set(jobs.map((job) => job.location))].sort((a, b) =>
        a.localeCompare(b),
    );
}

/** Filter jobs by department. "All" returns every posting. */
export function filterByDepartment(jobs: Job[], department: 'All' | string): Job[] {
    if (department === 'All') {
        return [...jobs];
    }
    return jobs.filter((job) => job.department === department);
}
