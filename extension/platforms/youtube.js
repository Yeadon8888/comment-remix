(function () {
  "use strict";

  const { commentsFromItems, appendNearActions, cleanUrl, register } = RemixPlatformHelpers;

  function matches(pageLocation) {
    return pageLocation.hostname === "www.youtube.com";
  }

  function findComments(root) {
    return commentsFromItems(
      root,
      ["ytd-comment-renderer", "ytd-comment-view-model", "ytm-comment-renderer"],
      ["#content-text", "#content", ".comment-text", "yt-formatted-string"]
    );
  }

  function getVideoUrl() {
    const url = new URL(location.href);
    const videoId = url.searchParams.get("v");
    if (videoId) return `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
    const shortsId = url.pathname.match(/^\/shorts\/([^/?]+)/)?.[1];
    return shortsId ? `https://www.youtube.com/shorts/${shortsId}` : cleanUrl(location.href);
  }

  function mountButton(commentNode, button) {
    appendNearActions(commentNode, button, ["#toolbar", "#action-buttons", "yt-button-shape"]);
  }

  register({ id: "youtube", name: "YouTube", matches, findComments, getVideoUrl, mountButton });
})();
