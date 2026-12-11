process.env.DB_PATH = ":memory:";
process.env.JWT_SECRET =
  "test-secret-that-is-long-enough-for-hs256-signing-0001";
process.env.UNIVERSITY_EMAIL_DOMAINS =
  "student.keiseruniversity.edu,keiseruniversity.edu";
process.env.EMAIL_DELIVERY = "console";
