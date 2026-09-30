export default defineContentScript({
  matches: ["<all_urls>"],
  main() {
    console.log("AI Immersive Reader: content script injetado");
  },
});
