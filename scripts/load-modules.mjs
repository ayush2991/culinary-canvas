import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

export function loadAppModules(
  files = ["utils.js", "scaling.js", "filters.js"]
) {
  const sandbox = {
    URL,
    console,
    CulinaryCanvas: {},
  };
  sandbox.globalThis = sandbox;
  const context = vm.createContext(sandbox);

  for (const file of files) {
    const filePath = path.join(process.cwd(), "js", file);
    const code = fs.readFileSync(filePath, "utf8");
    vm.runInContext(code, context, { filename: file });
  }

  return sandbox.CulinaryCanvas;
}
