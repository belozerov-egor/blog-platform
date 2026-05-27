import { Request, Response, Router } from 'express';
import { HttpStatus } from '../../core/types/http-statuses';
import {
  apiCallLogCollection,
  blogsCollection,
  commentsCollection,
  devicesCollection,
  postsCollection,
  usersCollection,
} from '../../db/mongo.db';

export const testingRouter = Router({});

testingRouter.delete('/all-data', async (req: Request, res: Response) => {
  await Promise.all([
    blogsCollection.deleteMany(),
    postsCollection.deleteMany(),
    usersCollection.deleteMany(),
    commentsCollection.deleteMany(),
    devicesCollection.deleteMany(),
    apiCallLogCollection.deleteMany(),
  ]);
  res.sendStatus(HttpStatus.NoContent);
});
