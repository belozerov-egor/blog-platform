import { Commentator, CommentViewModel, TComment } from '../domain/comment';
import { CommentsSortField } from '../routers/input/comments-sort-field';
import { PaginationAndSorting } from '../../core/types/pagination-and-sorting';
import { ForbiddenError } from '../../core/errors/forbidden.error';
import { PostsService } from '../../posts/application/posts.service';
import { CommentsRepository } from '../repositories/comments.repository';
import { CommentsQueryRepository } from '../repositories/comments.query.repository';
import { PostsRepository } from '../../posts/repositories/posts.repository';
import { inject } from 'inversify';

export class CommentsService {
  constructor(
    @inject(PostsService) private readonly postsService: PostsService,
    @inject(CommentsRepository)
    private readonly commentsRepository: CommentsRepository,
    @inject(CommentsQueryRepository)
    private readonly commentsQueryRepository: CommentsQueryRepository,
    @inject(PostsRepository) private readonly postsRepository: PostsRepository,
  ) {}
  async findManyComments(
    postId: string,
    dto: PaginationAndSorting<CommentsSortField>,
  ): Promise<{
    items: CommentViewModel[];
    totalCount: number;
    page: number;
    pageSize: number;
    pagesCount: number;
  }> {
    await this.postsService.findByIdOrFail(postId);
    return this.commentsQueryRepository.findMany(postId, dto);
  }
  async findByIdOrFail(id: string): Promise<CommentViewModel> {
    return this.commentsQueryRepository.findByIdOrFail(id);
  }
  async createComment(
    postId: string,
    content: string,
    commentatorInfo: Commentator,
  ): Promise<CommentViewModel> {
    const comment: TComment = {
      postId,
      content,
      commentatorInfo,
      createdAt: new Date(),
    };
    await this.postsRepository.findByIdOrFail(postId);
    const commentId = await this.commentsRepository.create(comment);
    return await this.commentsQueryRepository.findByIdOrFail(commentId);
  }
  async deleteComment(id: string, userId: string): Promise<void> {
    const comment = await this.commentsQueryRepository.findByIdOrFail(id);
    if (comment.commentatorInfo.userId !== userId) {
      throw new ForbiddenError(
        'If try delete the comment that is not your own',
      );
    }
    await this.commentsRepository.delete(id);
  }
  async updateComment(
    id: string,
    content: string,
    userId: string,
  ): Promise<void> {
    const comment = await this.commentsQueryRepository.findByIdOrFail(id);
    if (comment.commentatorInfo.userId !== userId) {
      throw new ForbiddenError(
        'If try update the comment that is not your own',
      );
    }
    await this.commentsRepository.update(id, content);
  }
}
