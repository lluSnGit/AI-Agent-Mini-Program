# Homepage Card Drag-Sort Design

**Problem**

The homepage configuration model, admin UI, and mini-program homepage still assume two fixed sections: `imageVideoServices` and `aiServices`. That blocks a simpler homepage layout and makes card ordering awkward because editors must manage cards inside section buckets and manually edit `sort` values.

The requested behavior is different:

- remove homepage section boundaries
- treat the homepage cards as one unified list
- let editors reorder cards by drag-and-drop in the Electron admin
- keep the mini-program homepage consistent after desktop apply and refresh

**Decision**

Adopt a single-list homepage card model and make drag ordering the only ordering mechanism in the admin.

- The backend homepage config will move from `sections: Array<{ id, cards }>` to `cards: HomePageCard[]`.
- The Electron admin will render one sortable card list instead of two section editors.
- The mini-program homepage will render one continuous card grid from that unified list.
- Old section-based configs remain readable through a compatibility normalization path, but all newly published configs use the new flat shape.

**Approach**

1. Flatten the homepage config schema so cards are stored as one ordered collection.
2. Normalize old persisted `sections` payloads into the new flat `cards` model when reading.
3. Rebuild the admin card editor around one draggable list and remove manual `sort` editing.
4. Update desktop apply output and mini-program page-data helpers so they consume a single ordered card list.
5. Keep publishing deterministic by deriving stored order from the current drag result rather than trusting ad hoc user-entered sort numbers.

**Why This Approach**

- It matches the requested UX directly instead of simulating a flat list on top of a sectioned model.
- It removes a data-model mismatch that would otherwise keep leaking into the admin, sync layer, and mini-program rendering.
- It keeps future homepage changes simpler because card placement is defined by one ordered list instead of section membership plus per-section sort.

**Scope**

In scope:

- homepage config schema and normalization
- Electron admin card editor layout and ordering interaction
- desktop apply output contract
- mini-program homepage data transformation and rendering
- tests covering compatibility, publish payload ordering, and local apply behavior

Out of scope:

- changing card detail-page content models
- redesigning homepage visuals beyond removing section grouping
- adding arbitrary freeform grid coordinates
- changing non-homepage mini-program pages

**Architecture**

The backend remains the source of persisted homepage configuration, but its card collection becomes a single ordered array. On read, a compatibility layer accepts both shapes:

- new shape: `cards`
- old shape: `sections[].cards`

The Electron admin edits only the new logical shape. If an old config is loaded, it is flattened before entering form state. On publish, the admin emits only the flat shape.

The desktop sync layer writes the same unified card list into the generated local mini-program config module. The mini-program homepage data helper converts that config into one `cards` array for rendering, filtering disabled cards and preserving order.

**Admin Interaction**

- Replace the two section cards with one "homepage cards" editor.
- Each card row keeps the current editable fields: `id`, `title`, `description`, `imageUrl`, `route`, `enabled`.
- Remove the visible `sort` input.
- Add drag handles and drag-and-drop reordering inside the list.
- New cards append to the end of the list.
- Deleting a card compacts the list automatically.
- Publish uses the current list order to generate the stored card ordering.

**Mini-Program Rendering**

- Replace the two fixed `<view class="section">` blocks with one card grid.
- Replace `imageVideoServices` and `aiServices` page data with a single `cards` collection.
- Keep card tap behavior unchanged by continuing to route through `item.route`.
- Preserve local-first behavior so desktop-applied config remains authoritative in the checked-out mini-program after refresh.

**Compatibility and Migration**

- Reading old configs: flatten `sections` in their existing section order, then by each card's `sort`.
- Writing new configs: always emit the flat `cards` structure.
- Rollback remains valid because old stored versions can still be normalized at read time.
- Once an old version is loaded and republished, it becomes a new flat-shape version.

**Testing Strategy**

- Add backend/config normalization coverage proving old `sections` payloads flatten correctly and new `cards` payloads remain stable.
- Add admin runtime tests covering reorder operations, publish payload ordering, and add/delete behavior.
- Update desktop apply tests so generated mini-program config uses the unified `cards` shape.
- Update mini-program page-data tests so homepage rendering depends on one ordered card list and no longer references fixed section ids.

**Risks**

- The current admin web source is not present as a normal source tree in this checkout, so modifying the runtime safely may require reconstructing or replacing part of the admin UI code path rather than editing a maintained `src` tree.
- Existing persisted homepage versions may contain incomplete or inconsistent `sort` values; the compatibility flattener must handle missing numbers deterministically.
- The mini-program homepage layout may look denser after section removal, so tests should focus on order correctness and rendering stability rather than assuming old grouping semantics.
