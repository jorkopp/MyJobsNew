// Creates, finds and updates user accounts.
const { callDb } = require("./dbService");

const EMPTY_PROFILE = {
  resumeText: "",
  workTypes: [],
  industries: [],
  country: "",
  city: "",
  theme: "system",
  relocate: "no",
};

function withDefaults({ user }) {
  return user && { ...user, profile: { ...EMPTY_PROFILE, ...user.profile } };
}

const cleanEmail = (email) => email.toLowerCase().trim();

module.exports = {
  createUser: async ({ email, ...rest }) =>
    withDefaults(await callDb("createUser", { email: cleanEmail(email), ...rest })),
  findUser: async (id) => withDefaults(await callDb("findUser", { id })),
  findLogin: async (email) => withDefaults(await callDb("findLogin", { email: cleanEmail(email) })),
  updateProfile: async (id, changes) =>
    withDefaults(await callDb("updateProfile", { id, changes })),
};
