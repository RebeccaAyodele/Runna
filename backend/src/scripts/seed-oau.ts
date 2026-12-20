import argon2 from 'argon2';
import dotenv from 'dotenv';
import { pool } from '../config/db.js';

dotenv.config();

async function ensureDemoUser() {
    const email = 'tunde.adebayo@student.oauife.edu.ng';
    const existing = await pool.query(
        'SELECT id, full_name FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1;',
        [email]
    );
    if (existing.rows[0]) {
        return existing.rows[0] as { id: string; full_name: string };
    }

    const passwordHash = await argon2.hash('RunnaDemo2026!');
    const inserted = await pool.query(
        `INSERT INTO users (full_name, email, matric_number, phone, password_hash, is_verified)
         VALUES ($1, $2, $3, $4, $5, TRUE)
         RETURNING id, full_name;`,
        ['Tunde Adebayo', email, 'CSC/2021/104', '08034567890', passwordHash]
    );
    return inserted.rows[0] as { id: string; full_name: string };
}

async function runSeed() {
    const demoUser = await ensureDemoUser();

    // Find the primary user (not the demo user) so active runs appear in their My Runs tab
    const primaryRes = await pool.query(
        'SELECT id, full_name FROM users WHERE id <> $1 ORDER BY created_at ASC LIMIT 1;',
        [demoUser.id]
    );
    const primaryUser = (primaryRes.rows[0] as { id: string; full_name: string } | undefined) ?? demoUser;

    const now = Date.now();
    const hoursFromNow = (h: number) => new Date(now + h * 60 * 60 * 1000).toISOString();

    const seedTasks = [
        {
            title: 'Buy 2 plates of Jollof at New Buka',
            description: 'Grab 2 plates of Jollof with chicken and plantain from New Buka and bring to Angola Hall Block A.',
            proofRequirement: 'Receipt photo',
            location: 'New Buka → Angola Hall',
            fee: 800,
            status: 'open',
            posterId: demoUser.id,
            runnerId: null,
            deadlineAt: hoursFromNow(1.5),
        },
        {
            title: 'Pick up waybill parcel at Main Gate',
            description: 'Collect a small electronics parcel from the GIG dispatch rider at Main Gate and drop at Fajuyi Hall porter lodge.',
            proofRequirement: 'Drop-off photo',
            location: 'Main Gate → Fajuyi Hall',
            fee: 1200,
            status: 'open',
            posterId: demoUser.id,
            runnerId: null,
            deadlineAt: hoursFromNow(24),
        },
        {
            title: 'Print & bind CHM 201 manual at Spider',
            description: 'Print 24-page PDF in spiral binding at Spider Building and drop off at Moremi Hall.',
            proofRequirement: 'Receipt photo',
            location: 'Spider Building → Moremi Hall',
            fee: 1500,
            status: 'open',
            posterId: demoUser.id,
            runnerId: null,
            deadlineAt: hoursFromNow(36),
        },
        {
            title: 'Queue & collect bursary receipt',
            description: 'Help queue at Senate Building bursary desk to stamp my departmental dues teller and bring to SUB.',
            proofRequirement: 'Stamped slip',
            location: 'Senate Building → SUB',
            fee: 2000,
            status: 'open',
            posterId: demoUser.id,
            runnerId: null,
            deadlineAt: hoursFromNow(48),
        },
        {
            title: 'Collect stamped clearance slip from White House',
            description: 'Pick up my signed course registration slip from the CSC department office and deliver to Moremi Hall.',
            proofRequirement: 'Stamped slip',
            location: 'White House → Moremi Hall',
            fee: 1800,
            status: 'in_progress',
            posterId: demoUser.id,
            runnerId: primaryUser.id,
            deadlineAt: hoursFromNow(2.5),
        },
        {
            title: 'Deliver lab coat to Faculty of Science',
            description: 'Pick up my white lab coat from Mozambique Hall and drop it at Zoology lab.',
            proofRequirement: 'Drop-off photo',
            location: 'Mozambique Hall → Faculty of Science',
            fee: 1000,
            status: 'claimed',
            posterId: primaryUser.id,
            runnerId: demoUser.id,
            deadlineAt: hoursFromNow(5),
        },
    ];

    let insertedCount = 0;
    let refreshedCount = 0;
    for (const item of seedTasks) {
        const exists = await pool.query(
            'SELECT id, status FROM tasks WHERE title = $1 LIMIT 1;',
            [item.title]
        );
        if (exists.rows.length > 0) {
            const row = exists.rows[0] as { id: string; status: string };
            if (item.status === 'open' && (row.status === 'open' || row.status === 'expired')) {
                await pool.query(
                    `UPDATE tasks SET status = 'open', deadline_at = $1, updated_at = NOW() WHERE id = $2;`,
                    [item.deadlineAt, row.id]
                );
                refreshedCount += 1;
            }
            continue;
        }

        await pool.query(
            `INSERT INTO tasks (
                title, description, proof_requirement, location, fee,
                status, poster_id, runner_id, deadline_at, claimed_at
             ) VALUES (
                $1, $2, $3, $4, $5,
                $6, $7, $8, $9, $10
             );`,
            [
                item.title,
                item.description,
                item.proofRequirement,
                item.location,
                item.fee,
                item.status,
                item.posterId,
                item.runnerId,
                item.deadlineAt,
                item.runnerId ? new Date().toISOString() : null,
            ]
        );
        insertedCount += 1;
    }

    console.log(`Seeded ${insertedCount} new and refreshed ${refreshedCount} OAU errands (poster demo: ${demoUser.full_name}, primary: ${primaryUser.full_name}).`);
}

runSeed()
    .catch((err) => {
        console.error('Seed failed:', err);
        process.exitCode = 1;
    })
    .finally(async () => {
        await pool.end();
    });
