console.log("🚀 LinkedIn AI Extension Loaded");

/* =========================================
   CONFIG
========================================= */

const BACKEND_URL = "http://localhost:8080/api/linkedin/comment";
const DEFAULT_TONE = "professional";

/* =========================================
   Create AI Button
========================================= */
function createAIButton(editor) {

    const button = document.createElement("button");
    button.innerText = "AI Comment";
    button.className = "ai-comment-btn";

    button.style.marginTop = "8px";
    button.style.padding = "6px 12px";
    button.style.background = "#0A66C2";
    button.style.color = "white";
    button.style.border = "none";
    button.style.borderRadius = "20px";
    button.style.cursor = "pointer";
    button.style.fontSize = "14px";

    button.addEventListener("click", async () => {
        await handleAIComment(editor, button);
    });

    return button;
}

/* =========================================
   Extract Post Data
========================================= */
function extractPostData(editor) {

    let container = editor;
    let postWrapper = null;

    // Find wrapper containing feed-commentary
    for (let i = 0; i < 20; i++) {
        if (!container) break;

        if (container.querySelector('p[data-view-name="feed-commentary"]')) {
            postWrapper = container;
            break;
        }

        container = container.parentElement;
    }

    if (!postWrapper) return null;

    /* ===== Extract Author Name ===== */

    let authorName = "";

    const actorImageAnchor = postWrapper.querySelector(
        'a[data-view-name="feed-actor-image"]'
    );

    if (actorImageAnchor) {
        const actorSection = actorImageAnchor.closest("div");
        const nameEl = actorSection?.querySelector("p");

        if (nameEl) {
            let rawName = nameEl.innerText.trim();
            rawName = rawName.split("\n")[0];
            rawName = rawName.replace(/•.*$/, "").trim();
            authorName = rawName;
        }
    }

    /* ===== Extract Post Content ===== */

    let postText = "";

    const postContentEl = postWrapper.querySelector(
        'p[data-view-name="feed-commentary"]'
    );

    if (postContentEl) {
        postText = postContentEl.innerText.trim();
    }

    return { authorName, postText };
}

/* =========================================
   Insert Comment into ProseMirror
========================================= */
function insertComment(editor, text) {

    editor.focus();

    editor.innerHTML = "";
    editor.innerHTML = `<p>${text}</p>`;

    editor.dispatchEvent(new Event("input", { bubbles: true }));
}

/* =========================================
   Handle AI Generation
========================================= */
async function handleAIComment(editor, button) {

    const data = extractPostData(editor);

    if (!data || !data.postText) {
        console.log("❌ Failed to extract post data");
        return;
    }

    console.log("📦 Sending to backend:", data);

    try {

        button.innerText = "Generating...";
        button.disabled = true;

        const response = await fetch(BACKEND_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                authorName: data.authorName,
                postContent: data.postText,
                tone: DEFAULT_TONE
            })
        });

        if (!response.ok) {
            throw new Error("Backend request failed");
        }

        const generatedComment = await response.text();

        insertComment(editor, generatedComment);

    } catch (error) {
        console.error("❌ Error generating comment:", error);
        alert("Failed to generate AI comment");
    } finally {
        button.innerText = "AI Comment";
        button.disabled = false;
    }
}

/* =========================================
   Inject Button
========================================= */
function injectButton(editor) {

    if (!editor) return;

    if (editor.dataset.aiButtonInjected === "true") return;

    const button = createAIButton(editor);

    if (editor.parentElement) {
        editor.parentElement.appendChild(button);
        editor.dataset.aiButtonInjected = "true";
    }
}

/* =========================================
   Detect Comment Editors
========================================= */
function detectCommentBoxes() {

    const editors = document.querySelectorAll(
        'div[role="textbox"][contenteditable="true"].ProseMirror'
    );

    editors.forEach(editor => {
        injectButton(editor);
    });
}

/* =========================================
   SPA Mutation Observer
========================================= */
const observer = new MutationObserver(() => {
    detectCommentBoxes();
});

observer.observe(document.body, {
    childList: true,
    subtree: true
});

console.log("👂 MutationObserver started");
