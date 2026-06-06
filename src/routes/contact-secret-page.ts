import { load } from "../persistence";

const root = document.getElementById("root")!;

if (!load().bossDefeated) {
  root.innerHTML = `
    <div class="gate">
      <h1>Not yet.</h1>
      <p>This page only unlocks after you defeat the Procrastination Goblin in-game.</p>
      <p><a href="/">⬅ Back to the game</a></p>
    </div>
  `;
} else {
  root.innerHTML = `
    <h1>You found me.</h1>
    <p>The shortcut works. Drop a note — I read every one.</p>
    <form name="secret-contact" method="POST" data-netlify="true">
      <input type="hidden" name="form-name" value="secret-contact" />
      <label>Your name <input name="name" required /></label>
      <label>Your email <input name="email" type="email" required /></label>
      <label>What's up? <textarea name="message" rows="5" required></textarea></label>
      <button type="submit">Send</button>
    </form>
    <p style="margin-top: 24px;"><a href="/">⬅ Back to the game</a></p>
  `;
}
