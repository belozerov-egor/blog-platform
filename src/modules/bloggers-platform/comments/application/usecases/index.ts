import { CreateCommentUseCase } from './create-comment.usecase';
import { UpdateCommentUseCase } from './update-comment.usecase';
import { DeleteCommentUseCase } from './delete-comment.usecase';

export const CommentsCommandHandlers = [
  CreateCommentUseCase,
  UpdateCommentUseCase,
  DeleteCommentUseCase,
];
