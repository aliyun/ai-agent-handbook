import { publicBookData } from "./book.mjs";

export default {
  watch: [
    "../0*/**/*.md",
    "../README*.md",
    "../website/*.md",
  ],
  load: publicBookData,
};
