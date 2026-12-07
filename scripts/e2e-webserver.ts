import { spawn, spawnSync } from "node:child_process";

const env = { ...process.env };
spawnSync("npx", ["tsx", "scripts/db-reset.ts"], { stdio: "inherit", env, shell: true });
spawnSync("npx", ["next", "build"], { stdio: "inherit", env, shell: true });
const child = spawn("npx", ["next", "start", "--port", "4173"], {
  stdio: "inherit",
  env,
  shell: true,
});
child.on("exit", (code) => process.exit(code ?? 1));
