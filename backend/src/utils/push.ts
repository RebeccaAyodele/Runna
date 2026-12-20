import { pool } from '../config/db.js';

let columnEnsured = false;

async function ensurePushTokenColumn(): Promise<void> {
    if (columnEnsured) return;
    await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS expo_push_token TEXT;');
    columnEnsured = true;
}

export async function saveUserPushToken(userId: string, token: string | null): Promise<void> {
    await ensurePushTokenColumn();
    await pool.query(
        'UPDATE users SET expo_push_token = $1, updated_at = NOW() WHERE id = $2;',
        [token, userId]
    );
}

export async function notifyUserPush(
    userId: string,
    payload: { title: string; body: string; data?: Record<string, string> }
): Promise<void> {
    try {
        await ensurePushTokenColumn();
        const res = await pool.query(
            'SELECT expo_push_token FROM users WHERE id = $1 LIMIT 1;',
            [userId]
        );
        const token = res.rows[0]?.expo_push_token as string | null | undefined;
        if (!token || !token.startsWith('ExponentPushToken[')) return;

        await fetch('https://exp.host/--/api/v2/push/send', {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                to: token,
                sound: 'default',
                title: payload.title,
                body: payload.body,
                data: payload.data ?? {},
            }),
        });
    } catch (err) {
        console.error('Push notification send error:', err);
    }
}
