/// <reference path="../pb_data/types.d.ts" />
// FY27 capacity planner: collections + one shared "planner" account.
// Every collection requires a signed-in user; public sign-up is disabled,
// so only someone holding the planner password (kept in the HTML file) can read or write.
migrate((app) => {
  const R = '@request.auth.id != ""';
  const rules = { listRule: R, viewRule: R, createRule: R, updateRule: R, deleteRule: R };
  const stamps = [
    { name: "created", type: "autodate", onCreate: true, onUpdate: false },
    { name: "updated", type: "autodate", onCreate: true, onUpdate: true },
  ];

  // Scenario tabs (one record per tab, whole scenario in `state`)
  app.save(new Collection({ type: "base", name: "tabs", ...rules, fields: [
    { name: "name", type: "text", required: true, max: 200 },
    { name: "state", type: "json", maxSize: 5000000 },
    { name: "createdAt", type: "text", max: 40 },
    ...stamps,
  ] }));

  // Small shared documents: default tab, capability list
  app.save(new Collection({ type: "base", name: "meta", ...rules, fields: [
    { name: "key", type: "text", required: true, max: 100 },
    { name: "data", type: "json", maxSize: 5000000 },
    ...stamps,
  ], indexes: ["CREATE UNIQUE INDEX idx_meta_key ON meta (key)"] }));

  // Who is looking at which tab
  app.save(new Collection({ type: "base", name: "presence", ...rules, fields: [
    { name: "client", type: "text", required: true, max: 64 },
    { name: "name", type: "text", max: 80 },
    { name: "tab", type: "text", max: 64 },
    { name: "seen", type: "number" },
    ...stamps,
  ], indexes: ["CREATE UNIQUE INDEX idx_presence_client ON presence (client)"] }));

  // Edit locks (one per locked item, expire on their own)
  app.save(new Collection({ type: "base", name: "locks", ...rules, fields: [
    { name: "key", type: "text", required: true, max: 200 },
    { name: "client", type: "text", max: 64 },
    { name: "name", type: "text", max: 80 },
    { name: "expires", type: "number" },
    ...stamps,
  ], indexes: ["CREATE UNIQUE INDEX idx_locks_key ON locks (key)"] }));

  // Shared planner account; no public sign-up
  const users = app.findCollectionByNameOrId("users");
  users.createRule = null;
  app.save(users);
  const email = $os.getenv("PB_PLANNER_EMAIL"), password = $os.getenv("PB_PLANNER_PASSWORD");
  if (email && password) {
    const rec = new Record(users);
    rec.set("email", email);
    rec.set("name", "FY27 planner");
    rec.setPassword(password);
    rec.setVerified(true);
    app.save(rec);
  }
}, (app) => {
  for (const n of ["locks", "presence", "meta", "tabs"]) {
    try { app.delete(app.findCollectionByNameOrId(n)); } catch (e) {}
  }
});
