import { describe, it, expect } from 'vitest';
import {
    sortByNewest,
    formatPostedDate,
    filterByEmploymentType,
    getDepartments,
    getLocations,
    filterByDepartment,
} from './jobs';
import type { Job } from '../types/job';

function makeJob(slug: string, postedDate: string): Job {
    return {
        slug,
        title: `Role ${slug}`,
        department: 'Technology',
        location: 'Remote',
        type: 'Full-time',
        remote: true,
        postedDate,
        summary: 'A role.',
    };
}

describe('sortByNewest', () => {
    it('orders jobs by posted date, newest first', () => {
        const jobs = [
            makeJob('a', '2027-01-01'),
            makeJob('b', '2027-03-15'),
            makeJob('c', '2027-02-10'),
        ];
        expect(sortByNewest(jobs).map((j) => j.slug)).toEqual(['b', 'c', 'a']);
    });

    it('does not mutate the input array', () => {
        const jobs = [makeJob('a', '2027-01-01'), makeJob('b', '2027-03-15')];
        const original = jobs.map((j) => j.slug);
        sortByNewest(jobs);
        expect(jobs.map((j) => j.slug)).toEqual(original);
    });
});

describe('formatPostedDate', () => {
    it('formats an ISO date as a readable string', () => {
        expect(formatPostedDate('2027-01-05')).toBe('January 5, 2027');
    });

    it('returns the raw value when the date is unparseable', () => {
        expect(formatPostedDate('not-a-date')).toBe('not-a-date');
    });
});

describe('filterByEmploymentType', () => {
    it('returns full-time postings for the Full-time filter', () => {
        const fullTime = makeJob('full-time', '2027-01-01');
        const contract = { ...makeJob('contract', '2027-01-02'), type: 'Contract' as const };

        expect(filterByEmploymentType([fullTime, contract], 'Full-time')).toEqual([fullTime]);
    });

    it('returns contract postings for the Contract filter', () => {
        const fullTime = makeJob('full-time', '2027-01-01');
        const contract = { ...makeJob('contract', '2027-01-02'), type: 'Contract' as const };

        expect(filterByEmploymentType([fullTime, contract], 'Contract')).toEqual([contract]);
    });

    it('returns a copy of all postings for the All filter', () => {
        const jobs = [makeJob('a', '2027-01-01'), makeJob('b', '2027-01-02')];
        const filtered = filterByEmploymentType(jobs, 'All');

        expect(filtered).toEqual(jobs);
        expect(filtered).not.toBe(jobs);
    });
});

describe('department filters', () => {
    it('returns unique departments in alphabetical order', () => {
        const finance = { ...makeJob('finance', '2027-01-01'), department: 'Finance' };
        const technology = makeJob('technology', '2027-01-02');
        const procurement = { ...makeJob('procurement', '2027-01-03'), department: 'Procurement' };

        expect(getDepartments([finance, technology, procurement, finance])).toEqual([
            'Finance',
            'Procurement',
            'Technology',
        ]);
    });

    it('filters postings by department', () => {
        const finance = { ...makeJob('finance', '2027-01-01'), department: 'Finance' };
        const procurement = { ...makeJob('procurement', '2027-01-02'), department: 'Procurement' };

        expect(filterByDepartment([finance, procurement], 'Finance')).toEqual([finance]);
        expect(filterByDepartment([finance, procurement], 'All')).toEqual([finance, procurement]);
    });
});

describe('getLocations', () => {
    it('returns unique locations in alphabetical order', () => {
        const remote = makeJob('remote', '2027-01-01');
        const woodinville = { ...makeJob('woodinville', '2027-01-02'), location: 'Woodinville, WA, USA' };

        expect(getLocations([woodinville, remote, woodinville])).toEqual([
            'Remote',
            'Woodinville, WA, USA',
        ]);
    });
});
