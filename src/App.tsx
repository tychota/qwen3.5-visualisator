import { useHash } from "./router";
import { TextTower } from "./routes/TextTower";
import { Sandbox } from "./routes/Sandbox";

export function App() {
  const hash = useHash();
  if (hash.startsWith("#/sandbox")) return <Sandbox />;
  return <TextTower />;
}
