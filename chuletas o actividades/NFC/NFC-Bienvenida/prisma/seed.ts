import { PrismaClient, EventType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const [dad, mom, kid] = await Promise.all([
    prisma.user.upsert({
      where: { deviceToken: 'device-token-dad' },
      update: {},
      create: { name: 'Papá', deviceToken: 'device-token-dad' },
    }),
    prisma.user.upsert({
      where: { deviceToken: 'device-token-mom' },
      update: {},
      create: { name: 'Mamá', deviceToken: 'device-token-mom' },
    }),
    prisma.user.upsert({
      where: { deviceToken: 'device-token-kid' },
      update: {},
      create: { name: 'Hijo', deviceToken: 'device-token-kid' },
    }),
  ]);

  await prisma.arrivalEvent.create({
    data: { userId: dad.id, tagId: 'tag-front-door', eventType: EventType.arrival },
  });

  await prisma.note.create({
    data: { fromUserId: mom.id, toUserId: dad.id, message: 'No olvides sacar la basura' },
  });

  await prisma.shoppingItem.create({
    data: { item: 'Leche', quantity: 2, addedByUserId: mom.id },
  });

  console.log('Seed completado:', { dad, mom, kid });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
