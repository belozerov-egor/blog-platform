import { Request, Response } from 'express';
import { errorsHandler } from '../../../core/errors/errors.handler';
import { HttpStatus } from '../../../core/types/http-statuses';
import { commentsService } from '../../../compossition-root';

export const updateCommentHandler = async (
  req: Request<{ id: string }, { content: string }>,
  res: Response,
) => {
  try {
    const { userId } = req.user!;
    const { id } = req.params;
    const { content } = req.body;
    await commentsService.updateComment(id, content, userId);
    res.sendStatus(HttpStatus.NoContent);
  } catch (error) {
    errorsHandler(error, res);
  }
};
