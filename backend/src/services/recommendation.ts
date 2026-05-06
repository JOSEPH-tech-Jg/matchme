// backend/src/services/recommendation.ts
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

const haversine = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371; // km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

export async function getRecommendations(userId: number) {
  const me = await prisma.user.findUnique({ where: { id: userId } });
  if (!me?.isProfileComplete) throw new Error("Complete profile first");

  const candidates = await prisma.user.findMany({
    where: { id: { not: userId }, isProfileComplete: true },
    select: { id: true, age: true, interests: true, musicGenre: true, favoriteFood: true, lookingFor: true, lat: true, lng: true }
  });

  const scored = candidates
    .map(other => {
      const dist = me.lat && me.lng && other.lat && other.lng 
        ? haversine(me.lat, me.lng, other.lat, other.lng) 
        : Infinity;
      if (dist > (me.maxRadius ?? 100)) return null;

      let score = 0;
      if (me.age && other.age && Math.abs(me.age - other.age) <= 5) score += 20;
      const common = (me.interests as string[]).filter(i => (other.interests as string[]).includes(i)).length;
      score += common * 15;
      if (me.musicGenre === other.musicGenre) score += 15;
      if (me.favoriteFood === other.favoriteFood) score += 10;
      if (me.lookingFor === other.lookingFor) score += 20;

      return { id: other.id, score };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);

  return scored.map(s => ({ id: s.id }));
}