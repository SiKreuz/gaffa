import adapter from "svelte-adapter-bun";

/** @param {{ include: string[] }} tsconfig */
function withStorybook(tsconfig) {
  return { ...tsconfig, include: [...tsconfig.include, "../.storybook/**/*.ts"] };
}

const config = {
  kit: {
    adapter: adapter(),
    typescript: { config: withStorybook },
  },
};

export default config;
