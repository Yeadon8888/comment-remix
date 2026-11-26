document.querySelector("#load-more").addEventListener("click", (event) => {
  const comment = document.createElement("article");
  comment.className = "demo-comment";
  comment.dataset.e2e = "comment-item";
  comment.innerHTML = `
    <div class="avatar purple">R</div>
    <div class="comment-body">
      <strong>Riley Example</strong>
      <p data-e2e="comment-level-1">Remix this as a three-step cooking story.</p>
      <div class="demo-comment-actions" data-e2e="comment-action"><span>Reply</span><span>New</span></div>
    </div>`;
  document.querySelector("#comments").append(comment);
  document.querySelector("#comment-count").textContent = "4";
  event.currentTarget.disabled = true;
  event.currentTarget.textContent = "All comments loaded";
});
