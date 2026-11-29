import "./styles/main.css";
import { GameApp } from "./app/GameApp";

const game = new GameApp();
game.start();

if (import.meta.hot) {
  import.meta.hot.dispose(() => game.stop());
}
