
process.env.JWT_SECRET = "devtrack-test-secret-for-jest-only";

const {
  connectTestDatabase,
  closeTestDatabase,
  clearTestDatabase,
} = require("./config/testDatabase");

beforeAll(async () => {
  await connectTestDatabase();
});

beforeEach(async () => {
  await clearTestDatabase();
});

afterAll(async () => {
  await closeTestDatabase();
});
