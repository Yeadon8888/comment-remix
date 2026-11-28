(function () {
  "use strict";

  const { text, cleanUrl, register } = RemixPlatformHelpers;

  function matches(pageLocation) {
    return pageLocation.hostname === "www.bilibili.com";
  }

  function rendererText(renderer) {
    const root = renderer.shadowRoot;
    if (!root) return "";
    const content = root.querySelector("#content, bili-rich-text");
    const richRoot = content?.shadowRoot || content?.querySelector("bili-rich-text")?.shadowRoot;
    return text(richRoot?.querySelector("#contents, #content") || content);
  }

  function collectRenderers(root, output = new Set()) {
    root.querySelectorAll?.("bili-comment-renderer, bili-comment-reply-renderer").forEach((renderer) => output.add(renderer));
    root.querySelectorAll?.("*").forEach((element) => {
      if (element.shadowRoot) collectRenderers(element.shadowRoot, output);
    });
    return output;
  }

  function findComments(root) {
    const commentsRoot = root.querySelector("bili-comments")?.shadowRoot;
    if (!commentsRoot) return [];
    return [...collectRenderers(commentsRoot)]
      .map((node) => ({ node, text: rendererText(node) }))
      .filter(({ text: value }) => value);
  }

  function getVideoUrl() {
    const match = location.pathname.match(/\/video\/(BV[0-9A-Za-z]+|av\d+)/i);
    return match ? `https://www.bilibili.com/video/${match[1]}` : cleanUrl(location.href);
  }

  function mountButton(commentNode, button) {
    const root = commentNode.shadowRoot;
    const actions = root?.querySelector("bili-comment-action-buttons-renderer");
    (actions?.shadowRoot || root || commentNode).append(button);
  }

  function buttonRoot(commentNode) {
    const root = commentNode.shadowRoot;
    return root?.querySelector("bili-comment-action-buttons-renderer")?.shadowRoot || root;
  }

  function hasButton(commentNode) {
    return buttonRoot(commentNode)?.querySelector(".comment-remix-button");
  }

  function clearButtons(root) {
    findComments(root).forEach(({ node }) => {
      buttonRoot(node)?.querySelectorAll(".comment-remix-actions").forEach((actions) => actions.remove());
      delete node.dataset.commentRemixMounted;
    });
  }

  register({
    id: "bilibili",
    name: "Bilibili",
    matches,
    findComments,
    getVideoUrl,
    mountButton,
    hasButton,
    clearButtons,
    pollInterval: 1500
  });
})();
