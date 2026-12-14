export interface Post {
  id?: number;
  userId: number;
  authorName: string;
  text: string;
  date: string;
  likes: number;
  likedBy: number[]; // <-- Массив ID пользователей, которые лайкнули
}
