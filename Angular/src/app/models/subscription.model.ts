export interface Subscription {
  id?: number;
  followerId: number; // Кто подписался
  followingId: number; // На кого подписались
}
