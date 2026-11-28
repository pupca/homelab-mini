/// <reference path="../pb_data/types.d.ts" />
// One record per shared value of a planner view (a box, a percentage, a person override...),
// so two people editing different things in the same view never overwrite each other.
migrate((app) => {
  const R = '@request.auth.id != ""';
  app.save(new Collection({ type: "base", name: "items",
    listRule: R, viewRule: R, createRule: R, updateRule: R, deleteRule: R,
    fields: [
      { name: "tab", type: "text", required: true, max: 64 },
      { name: "key", type: "text", required: true, max: 300 },
      { name: "value", type: "json", maxSize: 200000 },
      { name: "client", type: "text", max: 64 },
      { name: "created", type: "autodate", onCreate: true, onUpdate: false },
      { name: "updated", type: "autodate", onCreate: true, onUpdate: true },
    ],
    indexes: ["CREATE UNIQUE INDEX idx_items_tab_key ON items (tab, `key`)", "CREATE INDEX idx_items_tab ON items (tab)"],
  }));
}, (app) => {
  try { app.delete(app.findCollectionByNameOrId("items")); } catch (e) {}
});
