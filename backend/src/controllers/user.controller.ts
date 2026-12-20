import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware.js';
import { findUserById } from '../models/user.model.js';
import { getTasksByPoster, getCompletedTasksByRunner } from '../models/task.model.js';
import { PublicUserDto } from '../types/index.js';
import { saveUserPushToken } from '../utils/push.js';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const formatPublicUser = (user: any): PublicUserDto => ({
    id: user.id,
    fullName: user.full_name,
    matricNumber: user.matric_number,
    trustTier: 'new',
    avgRating: null,
    avatarUrl: user.avatar_url || null,
    createdAt: user.created_at
});

export const registerPushToken = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ error: { message: 'Unauthorized.', code: 'UNAUTHORIZED' } });
            return;
        }
        const { token } = req.body as { token?: unknown };
        if (typeof token !== 'string' || !token.startsWith('ExponentPushToken[')) {
            res.status(400).json({ error: { message: 'Valid Expo push token is required.', code: 'INVALID_PUSH_TOKEN' } });
            return;
        }
        await saveUserPushToken(req.user.userId, token);
        res.status(204).send();
    } catch (error) {
        console.error('registerPushToken error:', error);
        res.status(500).json({ error: { message: 'Unable to save push token.', code: 'INTERNAL_SERVER_ERROR' } });
    }
};

export const removePushToken = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ error: { message: 'Unauthorized.', code: 'UNAUTHORIZED' } });
            return;
        }
        await saveUserPushToken(req.user.userId, null);
        res.status(204).send();
    } catch (error) {
        console.error('removePushToken error:', error);
        res.status(500).json({ error: { message: 'Unable to remove push token.', code: 'INTERNAL_SERVER_ERROR' } });
    }
};

export const getUserProfile = async (req: Request, res: Response): Promise<void> => {
    try {
        const id = req.params.id as string;

        if (!UUID_REGEX.test(id)) {
            res.status(400).json({
                error: {
                    message: 'Invalid user ID format.',
                    code: 'INVALID_ID'
                }
            });
            return;
        }

        const user = await findUserById(id);

        if (!user) {
            res.status(404).json({
                error: {
                    message: 'User not found.',
                    code: 'USER_NOT_FOUND'
                }
            });
            return;
        }

        // Bounded pagination for user task history
        const rawLimit = Number(req.query.limit);
        const limit = Number.isInteger(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 50) : 20;

        const posted = await getTasksByPoster(id, limit);
        const completed = await getCompletedTasksByRunner(id, limit);

        res.status(200).json({
            user: formatPublicUser(user),
            posted,
            completed,
            ratingsCount: 0
        });
    } catch (error) {
        console.error('Error fetching user profile:', error);
        res.status(500).json({
            error: {
                message: 'Internal server error fetching user profile.',
                code: 'INTERNAL_SERVER_ERROR'
            }
        });
    }
};
