export interface Comment {
  id?: number;
  postId: number;
  authorName: string;
  text: string;
  date: string;
  userId?: number;
}
