# Sublica website guide

## Explore

- The site opens in English. Open the upper-right menu and select **简体中文** or **English** to switch in place. The choice is saved in the browser alongside stamps and appearance settings.

- Start at the center of the bridge. Click or tap the deck or a building to bounce toward it. Use the arrow keys or A and D to move. Tap the sky or water, swipe up on the candy, press Space, or use the up arrow to jump higher.
- Pause near a door to see its invitation. Select the invitation, tap the lit door, or press E to enter. Walking away dismisses the invitation. Escape closes a room.
- The upper-right menu contains the project directory, album, scene controls and instructions. Scroll down for direct access to all four repositories, experiments and documentation.
- The menu lets you choose a square candy, a rounded sprout, or a sprout carrying a tiny mail pouch. All three bounce with the same controls. Carried items stay behind the candy through a turn. The original six-block designs stay on the stamps. The scene menu controls time of day, weather, and appearance. Automatic mode follows local time with daylight from 06:00 to 18:00 and northern hemisphere seasons. The movement hint clears as exploration begins. The title stays in the sky. Use the footer link to return to the starting point.
- Complete a station’s experiment to receive its stamp. Select a collected stamp in the album to save a postcard using the current scenery. Collection flags and appearance preferences are kept in local browser storage. When storage is unavailable, progress lasts until the page closes or reloads.

## Character and inventory

- Select the candy to open its character sheet. Selecting the carried item opens the same sheet with inventory focus. The portrait reflects the current season. Tap it to see an expression.
- The upper-right section contains the equipped item, form and texture controls. Select one of five items below, use number keys 1 through 5, or drag the item onto the equipment area or portrait. Dropping elsewhere cancels the operation. Select the remove button to travel without gear.
- The three icon shortcuts lead to the stamp album, scene settings and controls. Each has a return button.
- The equipped sprout starts with a mail bag. Crossing the dispatch station, clock tower, twin towers, or lighthouse equips the key, magnifying glass, radio, or lantern respectively. The candy keeps its item until another event. A successful experiment can also equip that station’s item.
- Select an item for immediate use. Switch off automatic changes to keep it across stations. The selection and switch are local browser preferences. The two simpler forms carry nothing. Choosing an item switches to the equipped sprout.

## Experiments

These educational examples run independently. The site does not connect to a live agent, communication network or mailbox. Follow each project’s documentation for its actual contract.

- [Orditela](https://github.com/Sublica/Orditela) illustrates role-based publishing with a local list of permitted actions.
- [Pactium](https://github.com/Sublica/Pactium) signs a sample ledger head for each language at build time using an ephemeral key. The head contains a SHA-256 digest of the sample text. The browser recomputes that field and checks the original Ed25519 signature with Web Crypto. The page carries only public verification material. A valid demonstration signature is not an attestation about any real message.
- [Cordinary](https://github.com/Sublica/Cordinary) illustrates agreement on a shared communication profile with a radio analogy. Move the slider with touch, pointer or arrow keys to overlap the signals. Send a message, then return to the bridge to see the lights or shooting stars. These effects belong to the current visit.
- [BadTower.js](https://github.com/Sublica/BadTower.js) illustrates offline delivery with a per-visit in-memory queue. The example combines retrieval and acknowledgment.

## Source

Project names and public links live in `src/projects.js`. The English and Simplified Chinese text, including notices used in the verification demo, lives in `src/locales/`. Movement, the local experiments, rendering, and persistence are separated into modules. The build emits one standalone page and site icons. Generated output is ignored. The preview server is for local review.
