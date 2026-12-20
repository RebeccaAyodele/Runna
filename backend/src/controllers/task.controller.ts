import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware.js';
import {
    createTask,
    getOpenTasks,
    findTaskById,
    claimTask,
    startTask,
    completeTask,
    confirmTask,
    disputeTask,
    cancelTask,
    formatTask,
} from '../models/task.model.js';
import { uploadImageToCloudinary } from '../services/upload.service.js';
import { notifyUserPush } from '../utils/push.js';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const postTask = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({
                error: {
                    message: 'Unauthorized.',
                    code: 'UNAUTHORIZED'
                }
            });
            return;
        }

        const title = req.body.title;
        const description = req.body.description;
        const location = req.body.locationName || req.body.location;
        const rawFee = req.body.taskPrice !== undefined ? req.body.taskPrice : req.body.fee;
        const proofRequirement = req.body.proofRequirement;
        const deadlineAt = req.body.deadlineAt || null;

        if (typeof title !== 'string' || !title.trim()) {
            res.status(400).json({
                error: {
                    message: 'Please provide a valid task title.',
                    code: 'MISSING_TITLE'
                }
            });
            return;
        }

        if (typeof description !== 'string' || !description.trim()) {
            res.status(400).json({
                error: {
                    message: 'Please provide a valid task description.',
                    code: 'MISSING_DESCRIPTION'
                }
            });
            return;
        }

        if (typeof location !== 'string' || !location.trim()) {
            res.status(400).json({
                error: {
                    message: 'Please provide a location for the task.',
                    code: 'MISSING_LOCATION'
                }
            });
            return;
        }

        if (typeof proofRequirement !== 'string' || !proofRequirement.trim()) {
            res.status(400).json({
                error: {
                    message: 'Please provide what proof is required for completion (e.g. photo of receipt).',
                    code: 'MISSING_PROOF_REQUIREMENT'
                }
            });
            return;
        }

        // Strictly validate numeric fee type (reject booleans, arrays, objects)
        const isValidFeeType = typeof rawFee === 'number' || (typeof rawFee === 'string' && rawFee.trim() !== '');
        const numericFee = isValidFeeType ? Number(rawFee) : NaN;

        if (!isValidFeeType || !Number.isFinite(numericFee) || numericFee <= 0) {
            res.status(400).json({
                error: {
                    message: 'Task price / fee must be a valid number greater than 0.',
                    code: 'INVALID_FEE'
                }
            });
            return;
        }

        if (deadlineAt && (typeof deadlineAt !== 'string' || isNaN(Date.parse(deadlineAt)))) {
            res.status(400).json({
                error: {
                    message: 'Invalid deadline date format. Please provide a valid ISO date string.',
                    code: 'INVALID_DEADLINE'
                }
            });
            return;
        }

        const rawTask = await createTask({
            title: title.trim(),
            description: description.trim(),
            proofRequirement: proofRequirement.trim(),
            location: location.trim(),
            fee: numericFee,
            posterId: req.user.userId,
            deadlineAt
        });

        // Format response using user's real name from JWT
        const formatted = formatTask({
            ...rawTask,
            poster_name: req.user.fullName || 'Campus Student'
        });

        res.status(201).json({
            message: 'Task posted successfully!',
            task: formatted
        });
    } catch (error) {
        console.error('Error creating task:', error);
        res.status(500).json({
            error: {
                message: 'Internal server error creating task.',
                code: 'INTERNAL_SERVER_ERROR'
            }
        });
    }
};

export const listTasks = async (req: Request, res: Response): Promise<void> => {
    try {
        const rawLimit = Number(req.query.limit);
        const limit = Number.isInteger(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 50) : 20;
        const search = typeof req.query.search === 'string' ? req.query.search : undefined;
        const cursor = typeof req.query.cursor === 'string' ? req.query.cursor : undefined;

        const { tasks, nextCursor } = await getOpenTasks({ limit, search, cursor });
        res.status(200).json({ tasks, nextCursor });
    } catch (error) {
        console.error('Error fetching tasks:', error);
        res.status(500).json({
            error: {
                message: 'Internal server error fetching tasks.',
                code: 'INTERNAL_SERVER_ERROR'
            }
        });
    }
};

export const getTask = async (req: Request, res: Response): Promise<void> => {
    try {
        const id = req.params.id as string;

        if (!UUID_REGEX.test(id)) {
            res.status(400).json({
                error: {
                    message: 'Invalid task ID format.',
                    code: 'INVALID_ID'
                }
            });
            return;
        }

        const task = await findTaskById(id);
        if (!task) {
            res.status(404).json({
                error: {
                    message: 'Task not found.',
                    code: 'TASK_NOT_FOUND'
                }
            });
            return;
        }
        res.status(200).json({ task });
    } catch (error) {
        console.error('Error fetching task details:', error);
        res.status(500).json({
            error: {
                message: 'Internal server error fetching task.',
                code: 'INTERNAL_SERVER_ERROR'
            }
        });
    }
};

export const claimTaskHandler = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({
                error: {
                    message: 'Unauthorized.',
                    code: 'UNAUTHORIZED'
                }
            });
            return;
        }

        const id = req.params.id as string;

        if (!UUID_REGEX.test(id)) {
            res.status(400).json({
                error: {
                    message: 'Invalid task ID format.',
                    code: 'INVALID_ID'
                }
            });
            return;
        }

        const task = await findTaskById(id);
        if (!task) {
            res.status(404).json({
                error: {
                    message: 'Task not found.',
                    code: 'TASK_NOT_FOUND'
                }
            });
            return;
        }

        if (task.poster.id === req.user.userId) {
            res.status(400).json({
                error: {
                    message: 'You cannot claim your own task.',
                    code: 'CANNOT_CLAIM_OWN_TASK'
                }
            });
            return;
        }

        if (task.status !== 'open') {
            res.status(409).json({
                error: {
                    message: 'This task is no longer open.',
                    code: 'TASK_ALREADY_CLAIMED'
                }
            });
            return;
        }



        const updatedTask = await claimTask(id, req.user.userId);
        if (!updatedTask) {
            res.status(409).json({
                error: {
                    message: 'This task has already been claimed by someone else or has expired.',
                    code: 'TASK_ALREADY_CLAIMED'
                }
            });
            return;
        }

        void notifyUserPush(task.poster.id, {
            title: 'Your errand was claimed!',
            body: `${req.user.fullName || 'An OAU runner'} claimed "${task.title}".`,
            data: { taskId: id, url: `runna://tasks/${id}` },
        });

        res.status(200).json({
            message: 'Task claimed successfully!',
            task: updatedTask
        });
    } catch (error) {
        console.error('Error claiming task:', error);
        res.status(500).json({
            error: {
                message: 'Internal server error claiming task.',
                code: 'INTERNAL_SERVER_ERROR'
            }
        });
    }
};

export const startTaskHandler = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ error: { message: 'Unauthorized.', code: 'UNAUTHORIZED' } });
            return;
        }

        const id = req.params.id as string;
        if (!UUID_REGEX.test(id)) {
            res.status(400).json({ error: { message: 'Invalid task ID format.', code: 'INVALID_ID' } });
            return;
        }

        const task = await findTaskById(id);
        if (!task) {
            res.status(404).json({ error: { message: 'Task not found.', code: 'TASK_NOT_FOUND' } });
            return;
        }

        if (!task.doer || task.doer.id !== req.user.userId) {
            res.status(403).json({ error: { message: 'Only the assigned runner can start this task.', code: 'FORBIDDEN' } });
            return;
        }

        if (task.status !== 'claimed') {
            res.status(400).json({ error: { message: 'Task must be in claimed status to be started.', code: 'INVALID_TASK_STATUS' } });
            return;
        }

        const updatedTask = await startTask(id, req.user.userId);
        void notifyUserPush(task.poster.id, {
            title: 'Runner is on the way',
            body: `"${task.title}" is now in progress.`,
            data: { taskId: id, url: `runna://tasks/${id}` },
        });
        res.status(200).json({ message: 'Task started successfully!', task: updatedTask });
    } catch (error) {
        console.error('Error starting task:', error);
        res.status(500).json({ error: { message: 'Internal server error starting task.', code: 'INTERNAL_SERVER_ERROR' } });
    }
};


export const completeTaskHandler = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({
                error: {
                    message: 'Unauthorized.',
                    code: 'UNAUTHORIZED'
                }
            });
            return;
        }

        const id = req.params.id as string;

        if (!UUID_REGEX.test(id)) {
            res.status(400).json({
                error: {
                    message: 'Invalid task ID format.',
                    code: 'INVALID_ID'
                }
            });
            return;
        }

        let proofImageUrl: string | null = null;

        if (req.file) {
            try {
                proofImageUrl = await uploadImageToCloudinary(req.file.buffer, 'runna/proofs');
            } catch (uploadError) {
                console.error('Cloudinary upload error:', uploadError);
                res.status(502).json({
                    error: {
                        message: 'Failed to upload proof image. Please try again.',
                        code: 'UPLOAD_FAILED'
                    }
                });
                return;
            }
        } else if (typeof req.body.proofImageUrl === 'string' && req.body.proofImageUrl.trim()) {
            proofImageUrl = req.body.proofImageUrl.trim();
        } else if (typeof req.body.proofPhotoUrl === 'string' && req.body.proofPhotoUrl.trim()) {
            proofImageUrl = req.body.proofPhotoUrl.trim();
        }

        const updatedTask = await completeTask(id, req.user.userId, proofImageUrl);

        if (!updatedTask) {
            const task = await findTaskById(id);
            if (!task) {
                res.status(404).json({
                    error: {
                        message: 'Task not found.',
                        code: 'TASK_NOT_FOUND'
                    }
                });
                return;
            }
            if (task.doer?.id !== req.user.userId) {
                res.status(403).json({
                    error: {
                        message: 'Only the assigned runner can complete this task.',
                        code: 'FORBIDDEN'
                    }
                });
                return;
            }
            res.status(400).json({
                error: {
                    message: `Task cannot be marked completed from '${task.status}' status.`,
                    code: 'INVALID_STATUS_TRANSITION'
                }
            });
            return;
        }

        void notifyUserPush(updatedTask.poster.id, {
            title: 'Proof uploaded — confirm errand',
            body: `Review completion for "${updatedTask.title}".`,
            data: { taskId: id, url: `runna://tasks/${id}` },
        });

        res.status(200).json({
            message: 'Task marked as completed! Waiting for poster confirmation.',
            task: updatedTask
        });
    } catch (error) {
        console.error('Error completing task:', error);
        res.status(500).json({
            error: {
                message: 'Internal server error completing task.',
                code: 'INTERNAL_SERVER_ERROR'
            }
        });
    }
};

export const confirmTaskHandler = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({
                error: {
                    message: 'Unauthorized.',
                    code: 'UNAUTHORIZED'
                }
            });
            return;
        }

        const id = req.params.id as string;

        if (!UUID_REGEX.test(id)) {
            res.status(400).json({
                error: {
                    message: 'Invalid task ID format.',
                    code: 'INVALID_ID'
                }
            });
            return;
        }

        const updatedTask = await confirmTask(id, req.user.userId);

        if (!updatedTask) {
            const task = await findTaskById(id);
            if (!task) {
                res.status(404).json({
                    error: {
                        message: 'Task not found.',
                        code: 'TASK_NOT_FOUND'
                    }
                });
                return;
            }
            if (task.poster.id !== req.user.userId) {
                res.status(403).json({
                    error: {
                        message: 'Only the task poster can confirm completion and release payment.',
                        code: 'FORBIDDEN'
                    }
                });
                return;
            }
            res.status(400).json({
                error: {
                    message: `Task cannot be confirmed from '${task.status}' status. It must be completed first.`,
                    code: 'INVALID_STATUS_TRANSITION'
                }
            });
            return;
        }

        if (updatedTask.doer?.id) {
            void notifyUserPush(updatedTask.doer.id, {
                title: 'Errand confirmed!',
                body: `"${updatedTask.title}" was confirmed by the poster.`,
                data: { taskId: id, url: `runna://tasks/${id}` },
            });
        }

        res.status(200).json({
            message: 'Task confirmed and payment released!',
            task: updatedTask
        });
    } catch (error) {
        console.error('Error confirming task:', error);
        res.status(500).json({
            error: {
                message: 'Internal server error confirming task.',
                code: 'INTERNAL_SERVER_ERROR'
            }
        });
    }
};

export const disputeTaskHandler = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({
                error: {
                    message: 'Unauthorized.',
                    code: 'UNAUTHORIZED'
                }
            });
            return;
        }

        const id = req.params.id as string;

        if (!UUID_REGEX.test(id)) {
            res.status(400).json({
                error: {
                    message: 'Invalid task ID format.',
                    code: 'INVALID_ID'
                }
            });
            return;
        }

        const updatedTask = await disputeTask(id, req.user.userId);

        if (!updatedTask) {
            const task = await findTaskById(id);
            if (!task) {
                res.status(404).json({
                    error: {
                        message: 'Task not found.',
                        code: 'TASK_NOT_FOUND'
                    }
                });
                return;
            }
            if (task.poster.id !== req.user.userId && task.doer?.id !== req.user.userId) {
                res.status(403).json({
                    error: {
                        message: 'Only the poster or runner associated with this task can open a dispute.',
                        code: 'FORBIDDEN'
                    }
                });
                return;
            }
            res.status(400).json({
                error: {
                    message: `Task cannot be disputed from '${task.status}' status.`,
                    code: 'INVALID_STATUS_TRANSITION'
                }
            });
            return;
        }

        res.status(200).json({
            message: 'Task dispute opened. Support will review the task history.',
            task: updatedTask
        });
    } catch (error) {
        console.error('Error disputing task:', error);
        res.status(500).json({
            error: {
                message: 'Internal server error disputing task.',
                code: 'INTERNAL_SERVER_ERROR'
            }
        });
    }
};

export const cancelTaskHandler = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({
                error: {
                    message: 'Unauthorized.',
                    code: 'UNAUTHORIZED'
                }
            });
            return;
        }

        const id = req.params.id as string;

        if (!UUID_REGEX.test(id)) {
            res.status(400).json({
                error: {
                    message: 'Invalid task ID format.',
                    code: 'INVALID_ID'
                }
            });
            return;
        }

        const updatedTask = await cancelTask(id, req.user.userId);

        if (!updatedTask) {
            const task = await findTaskById(id);
            if (!task) {
                res.status(404).json({
                    error: {
                        message: 'Task not found.',
                        code: 'TASK_NOT_FOUND'
                    }
                });
                return;
            }
            if (task.poster.id !== req.user.userId) {
                res.status(403).json({
                    error: {
                        message: 'Only the task poster can cancel this task.',
                        code: 'FORBIDDEN'
                    }
                });
                return;
            }
            res.status(400).json({
                error: {
                    message: `Only open tasks can be cancelled (current status: '${task.status}').`,
                    code: 'CANNOT_CANCEL_TASK'
                }
            });
            return;
        }

        res.status(200).json({
            message: 'Task cancelled successfully.',
            task: updatedTask
        });
    } catch (error) {
        console.error('Error cancelling task:', error);
        res.status(500).json({
            error: {
                message: 'Internal server error cancelling task.',
                code: 'INTERNAL_SERVER_ERROR'
            }
        });
    }
};
