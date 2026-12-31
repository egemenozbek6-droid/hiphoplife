import type { Config } from "tailwindcss";
export default { content: ["./app/**/*.tsx"], theme: { extend: { colors: { neon: "var(--neon)" } } } } satisfies Config;
