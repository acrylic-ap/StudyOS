import { Mark, mergeAttributes } from "@tiptap/core";

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    blindKeyword: {
      setBlindKeyword: () => ReturnType;
      unsetBlindKeyword: () => ReturnType;
      toggleBlindKeyword: () => ReturnType;
    };
  }
}

export const BlindKeyword = Mark.create({
  name: "blindKeyword",

  parseHTML() {
    return [{ tag: "span[data-blind]" }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["span", mergeAttributes(HTMLAttributes, { "data-blind": "true", class: "blind-keyword" }), 0];
  },

  addCommands() {
    return {
      setBlindKeyword:
        () =>
        ({ commands }) =>
          commands.setMark(this.name),
      unsetBlindKeyword:
        () =>
        ({ commands }) =>
          commands.unsetMark(this.name),
      toggleBlindKeyword:
        () =>
        ({ commands }) =>
          commands.toggleMark(this.name),
    };
  },
});
