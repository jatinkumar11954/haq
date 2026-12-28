import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

/** Lets plain Node run the project's TypeScript: "@/x" means src/x.ts, and "./x" may leave out ".ts". */
const src = new URL("../src/", import.meta.url);

registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith("@/")) return next(pathToFileURL(`${fileURLToPath(src)}${specifier.slice(2)}.ts`).href, context);
    const isProjectFile = context.parentURL?.startsWith("file:") && !context.parentURL.includes("/node_modules/");
    if (isProjectFile && /^\.\.?\//.test(specifier) && !/\.\w+$/.test(specifier)) return next(`${specifier}.ts`, context);
    return next(specifier, context);
  },
});
