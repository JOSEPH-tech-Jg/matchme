import { PrismaClient } from '@prisma/client';
import { faker } from '@faker-js/faker';
import bcryptjs from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('--- Cleaning Database ---');
  // Order matters for safety
  await prisma.message.deleteMany();
  await prisma.chat.deleteMany();
  await prisma.connection.deleteMany();
  await prisma.connectionRequest.deleteMany();
  await prisma.dismissedMatch.deleteMany();
  await prisma.user.deleteMany();

  console.log('--- Seeding 100 Fictitious Users ---');

  const password = await bcryptjs.hash('password123', 10);

  const interestsPool = ['Hiking', 'Gaming', 'Cooking', 'Vinyl Records', 'Space Travel', 'Board Games', 'Dog Walking', 'Live Music', 'Yoga', 'Photography'];
  const musicPool = ['Rock', 'Jazz', 'Techno', 'Classical', 'Hip Hop', 'Indie'];
  const foodPool = ['Italian', 'Sushi', 'Burgers', 'Vegan', 'Mexican', 'Thai'];
  const lookingForPool = ['Friendship', 'Relationship', 'Gaming Buddy', 'Professional'];

  // FIX 1: Explicitly type the array so it's not "never[]"
  const users: any[] = [];

  for (let i = 0; i < 100; i++) {
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();
    
    users.push({
      email: faker.internet.email({ firstName, lastName }) + i, // Add i to ensure uniqueness
      password: password,
      name: `${firstName} ${lastName}`,
      // FIX 2: Correct Faker v10 syntax (username instead of userName)
      username: faker.internet.username({ firstName, lastName }).toLowerCase() + i,
      age: faker.number.int({ min: 18, max: 60 }),
      gender: faker.helpers.arrayElement(['Male', 'Female', 'Non-binary']),
      bio: faker.lorem.sentences(2),
      interests: faker.helpers.arrayElements(interestsPool, { min: 3, max: 5 }),
      musicGenre: faker.helpers.arrayElement(musicPool),
      favoriteFood: faker.helpers.arrayElement(foodPool),
      lookingFor: faker.helpers.arrayElement(lookingForPool),
      lat: faker.location.latitude({ max: 51.6, min: 51.4 }), 
      lng: faker.location.longitude({ max: 0.2, min: -0.2 }),
      maxRadius: faker.number.int({ min: 5, max: 50 }),
      profilePicture: faker.image.avatar(),
      isProfileComplete: true,
    });
  }

  // FIX 3: Use createMany to insert everything at once
  await prisma.user.createMany({
    data: users,
  });

  console.log(`✅ Seeded ${users.length} users successfully!`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
