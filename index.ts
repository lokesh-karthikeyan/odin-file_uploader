import prisma from "./db.js";

async function main() {
  // Create a new user
  const user = await prisma.user.create({
    data: {
      email: "test@example.com",
      password: "supersecret",
    },
  });

  console.log("User created:", user);

  // Fetch all users
  const users = await prisma.user.findMany();
  console.log("All users:", users);
}

main()
  .catch((err) => {
    console.error("Error:", err);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

