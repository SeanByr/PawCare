// seeds awcare.db with test data

const { appDB } = require("./connection");
const { hashPassword } = require("../services/passwords");

const seed = appDB.transaction(() => {
  appDB.exec(
    "DELETE FROM reviews; DELETE FROM appointments; DELETE FROM vets; DELETE FROM users;",
  );

  // create users adn admin
  const addUser = appDB.prepare(
    "INSERT INTO users (user_name, user_email, user_password_hash, user_password_salt, user_role) VALUES (?, ?, ?, ?, ?)",
  );
  const admin = addUser.run(
    "Clinic Admin",
    "admin@pawcare.test",
    hashPassword("Admin123!"),
    "testsalt",
    "ADMIN",
  );
  const alice = addUser.run(
    "Alice Byrne",
    "alice@pawcare.test",
    hashPassword("Password1!"),
    "testsalt",
    "PET_OWNER",
  );
  const bob = addUser.run(
    "Bob Walsh",
    "bob@pawcare.test",
    hashPassword("Password1!"),
    "testsalt",
    "PET_OWNER",
  );

  // create vets
  const addVet = appDB.prepare(
    "INSERT INTO vets (vet_name, vet_specialty) VALUES (?, ?)",
  );
  const kelly = addVet.run("Dr. Sarah Kelly", "General practice");
  const murphy = addVet.run("Dr. Tom Murphy", "Surgery");
  addVet.run("Dr. Aoife Ryan", "Exotic animals");

  // create appointments
  const addAppt = appDB.prepare(
    `INSERT INTO appointments
       (user_id, vet_id, user_pet_name, user_pet_species, appointment_time, appointment_status)
     VALUES (?, ?, ?, ?, ?, ?)`,
  );
  addAppt.run(
    alice.lastInsertRowid,
    kelly.lastInsertRowid,
    "Max",
    "Dog",
    "2026-12-15T10:00",
    "ACCEPTED",
  );
  addAppt.run(
    bob.lastInsertRowid,
    murphy.lastInsertRowid,
    "Luna",
    "Cat",
    "2026-12-16T14:30",
    "PENDING",
  );

  // create reviews
  const addReview = appDB.prepare(
    "INSERT INTO reviews (user_id, review_rating, review_comment) VALUES (?, ?, ?)",
  );
  addReview.run(
    alice.lastInsertRowid,
    5,
    "Great care for Max, very friendly staff.",
  );
  addReview.run(bob.lastInsertRowid, 4, "Quick appointment, would come back.");

  return { admin, alice, bob };
});

seed();
