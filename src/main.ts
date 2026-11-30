import "./styles/main.css";
import { GameApp } from "./app/GameApp";

const game = new GameApp();
game.start().catch((error: unknown) => {
  console.error("Monkey Sling failed to start.", error);
  const root = document.querySelector<HTMLElement>("#app");
  if (root) {
    root.textContent = "Failed to start the game. See the browser console for details.";
  }
});

if (import.meta.hot) {
  import.meta.hot.dispose(() => game.stop());
}
