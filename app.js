(function () {
  const cfg = window.FIREBASE_CONFIG || {};

  // Default teks sesuai revisi terbaru pengguna
  const DEFAULTS = {
    title: "Jejak Kenangan",
    subtitle: "seribu diksi indah untukmu. strangers.",
    homeTitle: "MAU KUABADIKAN LEWAT APA?",
    letter:
      "kebetulan sekali, aku pandai dalam menulis, amatir dalam ngoding, gemar mendengarkan lagu, jadi mau ku abadikan lewat apa?\ntentang pertemuan, perpisahan, dan hal hal kecil yang tertinggal atau mungkin akan terhapus oleh waktu...",
    aboutTitle:
      "dari aku, untukmu, tolong hidup lebih baik lagi dan korbankan sedikit ego.",
    aboutText:
      'akan banyak orang yang datang. tapi tidak ada yang seperti aku. barangkali suatu hari nanti kamu akan mengerti apa itu "ego"',
    period: "2021-2026",
    author: "zn"
  };

  // Elements
  const brandTitle = document.getElementById("brandTitle");
  const brandSubtitle = document.getElementById("brandSubtitle");
  const connPill = document.getElementById("connPill");
  const connText = document.getElementById("connText");
  const themeToggle = document.getElementById("themeToggle");
  const openLoginBtn = document.getElementById("openLoginBtn");
  const logoutBtn = document.getElementById("logoutBtn");
  const tabSettingsBtn = document.getElementById("tabSettingsBtn");

  // Overview
  const homeTitle = document.getElementById("homeTitle");
  const homeLetter = document.getElementById("homeLetter");
  const latestSpotlight = document.getElementById("latestSpotlight");

  // Tabs content
  const gallerySearch = document.getElementById("gallerySearch");
  const galleryGrid = document.getElementById("galleryGrid");
  const timelineList = document.getElementById("timelineList");

  // Visitor gallery (public add-only)
  const visitorPhotoForm = document.getElementById("visitorPhotoForm");
  const vPhotoName = document.getElementById("vPhotoName");
  const vPhotoCaption = document.getElementById("vPhotoCaption");
  const vPhotoInput = document.getElementById("vPhotoInput");
  const vPhotoPreviewWrap = document.getElementById("vPhotoPreviewWrap");
  const vPhotoPreview = document.getElementById("vPhotoPreview");
  const vPhotoSizeInfo = document.getElementById("vPhotoSizeInfo");
  const vPhotoSubmitBtn = document.getElementById("vPhotoSubmitBtn");
  const vPhotoStatus = document.getElementById("vPhotoStatus");
  const visitorGalleryGrid = document.getElementById("visitorGalleryGrid");

  // Guestbook
  const guestbookForm = document.getElementById("guestbookForm");
  const guestName = document.getElementById("guestName");
  const guestText = document.getElementById("guestText");
  const guestSubmitBtn = document.getElementById("guestSubmitBtn");
  const guestStatus = document.getElementById("guestStatus");
  const allMessagesList = document.getElementById("allMessagesList");

  // About
  const aboutTitle = document.getElementById("aboutTitle");
  const aboutText = document.getElementById("aboutText");
  const aboutPeriod = document.getElementById("aboutPeriod");
  const aboutAuthor = document.getElementById("aboutAuthor");

  // Settings forms
  const uploadForm = document.getElementById("uploadForm");
  const photoInput = document.getElementById("photoInput");
  const photoPreviewWrap = document.getElementById("photoPreviewWrap");
  const photoPreview = document.getElementById("photoPreview");
  const photoSizeInfo = document.getElementById("photoSizeInfo");
  const dateLabelInput = document.getElementById("dateLabelInput");
  const captionInput = document.getElementById("captionInput");
  const uploadBtn = document.getElementById("uploadBtn");
  const uploadStatus = document.getElementById("uploadStatus");

  const profileForm = document.getElementById("profileForm");
  const editTitleInput = document.getElementById("editTitleInput");
  const editSubtitleInput = document.getElementById("editSubtitleInput");
  const editHomeTitleInput = document.getElementById("editHomeTitleInput");
  const editLetterInput = document.getElementById("editLetterInput");
  const editPeriodInput = document.getElementById("editPeriodInput");
  const editAuthorInput = document.getElementById("editAuthorInput");
  const profileStatus = document.getElementById("profileStatus");

  // Modals
  const loginModal = document.getElementById("loginModal");
  const loginForm = document.getElementById("loginForm");
  const loginEmail = document.getElementById("loginEmail");
  const loginPassword = document.getElementById("loginPassword");
  const loginError = document.getElementById("loginError");
  const loginSubmitBtn = document.getElementById("loginSubmitBtn");

  const detailModal = document.getElementById("detailModal");
  const detailImg = document.getElementById("detailImg");
  const detailDate = document.getElementById("detailDate");
  const detailCaption = document.getElementById("detailCaption");
  const detailDeletePostBtn = document.getElementById("detailDeletePostBtn");
  const detailCmtCount = document.getElementById("detailCmtCount");
  const detailCommentList = document.getElementById("detailCommentList");
  const detailCommentForm = document.getElementById("detailCommentForm");
  const detailCmtName = document.getElementById("detailCmtName");
  const detailCmtText = document.getElementById("detailCmtText");

  const visitorPhotoModal = document.getElementById("visitorPhotoModal");
  const vModalImg = document.getElementById("vModalImg");
  const vModalName = document.getElementById("vModalName");
  const vModalTime = document.getElementById("vModalTime");
  const vModalCaption = document.getElementById("vModalCaption");
  const vModalDeleteBtn = document.getElementById("vModalDeleteBtn");

  // State
  let auth = null;
  let db = null;
  let isAdmin = false;
  let compressedDataUrl = "";
  let visitorCompressedDataUrl = "";
  let postsMap = {};
  let visitorPhotosMap = {};
  let commentsMap = {};
  let activeDetailPostId = null;
  let activeVisitorPhotoId = null;

  const GUESTBOOK_KEY = "_guestbook";

  // Theme toggle (default: dark)
  const savedTheme = localStorage.getItem("knangan_theme") || "dark";
  document.documentElement.setAttribute("data-theme", savedTheme);
  themeToggle.addEventListener("click", () => {
    const next =
      document.documentElement.getAttribute("data-theme") === "dark"
        ? "light"
        : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("knangan_theme", next);
  });

  // Smooth scroll-reveal observer
  const revealObserver =
    "IntersectionObserver" in window
      ? new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                revealObserver.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.08, rootMargin: "0px 0px -20px 0px" }
        )
      : null;

  function applyReveal(container) {
    const els = container.querySelectorAll(".reveal");
    els.forEach((el, idx) => {
      el.style.transitionDelay = `${Math.min(idx * 45, 270)}ms`;
      if (revealObserver) {
        revealObserver.observe(el);
      } else {
        el.classList.add("is-visible");
      }
    });
  }

  // Tab Navigation
  function switchTab(tabName) {
    if (tabName === "pengaturan" && !isAdmin) tabName = "beranda";
    document.querySelectorAll(".nav-tab").forEach((btn) => {
      const isMatch = btn.getAttribute("data-tab") === tabName;
      btn.classList.toggle("active", isMatch);
      if (isMatch) {
        btn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      }
    });
    document.querySelectorAll(".tab-panel").forEach((panel) => {
      panel.classList.toggle("active", panel.id === `tab-${tabName}`);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.querySelectorAll(".nav-tab").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.getAttribute("data-tab")));
  });

  document.querySelectorAll("[data-go-tab]").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.getAttribute("data-go-tab")));
  });

  // Modals
  function openModal(el) {
    el.classList.remove("hidden");
  }
  function closeModal(el) {
    el.classList.add("hidden");
    if (el === detailModal) activeDetailPostId = null;
    if (el === visitorPhotoModal) activeVisitorPhotoId = null;
  }
  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-close-modal");
      closeModal(document.getElementById(id));
    });
  });

  openLoginBtn.addEventListener("click", () => {
    loginError.textContent = "";
    openModal(loginModal);
  });

  // Helpers
  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatTime(ms) {
    if (!ms) return "";
    try {
      return new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      }).format(new Date(ms));
    } catch {
      return "";
    }
  }

  function getSortedPosts() {
    return Object.entries(postsMap || {}).sort(
      (a, b) => (b[1].createdAt || 0) - (a[1].createdAt || 0)
    );
  }

  function getSortedVisitorPhotos() {
    return Object.entries(visitorPhotosMap || {}).sort(
      (a, b) => (b[1].createdAt || 0) - (a[1].createdAt || 0)
    );
  }

  // Kompresi foto otomatis (aman <= 420.000 karakter base64)
  async function compressImage(file) {
    const maxDim = 1000;
    const maxChars = 420000;
    const img = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const i = new Image();
        i.onload = () => resolve(i);
        i.onerror = () => reject(new Error("File bukan gambar yang valid."));
        i.src = reader.result;
      };
      reader.onerror = () => reject(new Error("Gagal membaca file foto."));
      reader.readAsDataURL(file);
    });

    let width = img.naturalWidth;
    let height = img.naturalHeight;
    if (width > maxDim || height > maxDim) {
      if (width >= height) {
        height = Math.round((height * maxDim) / width);
        width = maxDim;
      } else {
        width = Math.round((width * maxDim) / height);
        height = maxDim;
      }
    }

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    for (let scale = 1; scale >= 0.4; scale -= 0.15) {
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      for (const quality of [0.8, 0.7, 0.58, 0.46]) {
        const dataUrl = canvas.toDataURL("image/jpeg", quality);
        if (dataUrl.length <= maxChars) return dataUrl;
      }
    }
    throw new Error("Foto terlalu besar bahkan setelah dikompres. Pilih foto lain.");
  }

  // Preview foto admin
  photoInput.addEventListener("change", async () => {
    uploadStatus.textContent = "";
    compressedDataUrl = "";
    const file = photoInput.files[0];
    if (!file) {
      photoPreviewWrap.classList.add("hidden");
      return;
    }
    try {
      uploadStatus.textContent = "Mengompres foto...";
      compressedDataUrl = await compressImage(file);
      photoPreview.src = compressedDataUrl;
      const kb = Math.round((compressedDataUrl.length * 0.75) / 1024);
      photoSizeInfo.textContent = `Siap diunggah (~${kb} KB setelah kompresi otomatis)`;
      photoPreviewWrap.classList.remove("hidden");
      uploadStatus.textContent = "";
    } catch (err) {
      photoPreviewWrap.classList.add("hidden");
      uploadStatus.textContent = err.message;
    }
  });

  // Preview foto pengunjung
  vPhotoInput.addEventListener("change", async () => {
    vPhotoStatus.textContent = "";
    visitorCompressedDataUrl = "";
    const file = vPhotoInput.files[0];
    if (!file) {
      vPhotoPreviewWrap.classList.add("hidden");
      return;
    }
    try {
      vPhotoStatus.textContent = "Mengompres foto...";
      visitorCompressedDataUrl = await compressImage(file);
      vPhotoPreview.src = visitorCompressedDataUrl;
      const kb = Math.round((visitorCompressedDataUrl.length * 0.75) / 1024);
      vPhotoSizeInfo.textContent = `Siap dikirim (~${kb} KB setelah kompresi otomatis)`;
      vPhotoPreviewWrap.classList.remove("hidden");
      vPhotoStatus.textContent = "";
    } catch (err) {
      vPhotoPreviewWrap.classList.add("hidden");
      vPhotoStatus.textContent = err.message;
    }
  });

  // Modal Detail Foto Pembuat
  function openPostDetail(postId) {
    const post = postsMap[postId];
    if (!post) return;
    activeDetailPostId = postId;
    detailImg.src = post.image;
    detailDate.textContent = post.dateLabel || formatTime(post.createdAt);
    detailCaption.textContent = post.caption || "";
    detailDeletePostBtn.classList.toggle("hidden", !isAdmin);
    renderDetailComments();
    openModal(detailModal);
  }

  // Modal Preview Foto Pengunjung
  function openVisitorPhotoDetail(photoId) {
    const item = visitorPhotosMap[photoId];
    if (!item) return;
    activeVisitorPhotoId = photoId;
    vModalImg.src = item.image;
    vModalName.textContent = item.name || "Pengunjung";
    vModalTime.textContent = ` • ${formatTime(item.createdAt)}`;
    vModalCaption.textContent = item.caption || "";
    vModalDeleteBtn.classList.toggle("hidden", !isAdmin);
    openModal(visitorPhotoModal);
  }

  vModalDeleteBtn.addEventListener("click", async () => {
    if (!isAdmin || !db || !activeVisitorPhotoId) return;
    if (!confirm("Hapus foto pengunjung ini?")) return;
    try {
      await db.ref(`visitorPhotos/${activeVisitorPhotoId}`).remove();
      closeModal(visitorPhotoModal);
    } catch (err) {
      alert("Gagal menghapus foto: " + err.message);
    }
  });

  function renderDetailComments() {
    if (!activeDetailPostId) return;
    const cmts = Object.entries(commentsMap[activeDetailPostId] || {}).sort(
      (a, b) => (a[1].createdAt || 0) - (b[1].createdAt || 0)
    );
    detailCmtCount.textContent = cmts.length;
    if (cmts.length === 0) {
      detailCommentList.innerHTML = `<p class="hint">Belum ada komentar pada foto ini.</p>`;
      return;
    }
    detailCommentList.innerHTML = cmts
      .map(
        ([cmtId, cmt]) => `
        <div class="detail-comment-item">
          <div class="message-head">
            <span class="message-author">${escapeHtml(cmt.name)}</span>
            <span class="hint">${formatTime(cmt.createdAt)}</span>
          </div>
          <p class="message-text">${escapeHtml(cmt.text)}</p>
          ${
            isAdmin
              ? `<button class="danger-link" type="button" data-del-cmt="${escapeHtml(
                  activeDetailPostId
                )}|${escapeHtml(cmtId)}">Hapus komentar</button>`
              : ""
          }
        </div>`
      )
      .join("");

    detailCommentList.querySelectorAll("[data-del-cmt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [pId, cId] = btn.getAttribute("data-del-cmt").split("|");
        deleteComment(pId, cId);
      });
    });
  }

  async function deleteComment(postId, cmtId) {
    if (!isAdmin || !db) return;
    if (!confirm("Hapus pesan/komentar ini?")) return;
    try {
      await db.ref(`comments/${postId}/${cmtId}`).remove();
    } catch (err) {
      alert("Gagal menghapus: " + err.message);
    }
  }

  detailDeletePostBtn.addEventListener("click", async () => {
    if (!isAdmin || !db || !activeDetailPostId) return;
    if (!confirm("Hapus foto ini beserta komentarnya?")) return;
    try {
      const target = activeDetailPostId;
      await db.ref(`posts/${target}`).remove();
      await db.ref(`comments/${target}`).remove();
      closeModal(detailModal);
    } catch (err) {
      alert("Gagal menghapus foto: " + err.message);
    }
  });

  detailCommentForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!db || !activeDetailPostId) return;
    const name = detailCmtName.value.trim();
    const text = detailCmtText.value.trim();
    if (!name || !text) return;

    const btn = detailCommentForm.querySelector("button[type='submit']");
    btn.disabled = true;
    try {
      await db.ref(`comments/${activeDetailPostId}`).push({
        name,
        text,
        createdAt: Date.now()
      });
      detailCommentForm.reset();
    } catch (err) {
      alert("Gagal mengirim komentar: " + err.message);
    } finally {
      btn.disabled = false;
    }
  });

  // Render All Views
  function renderAll() {
    const posts = getSortedPosts();
    const vPhotos = getSortedVisitorPhotos();

    // Spotlight terbaru di Beranda
    if (posts.length === 0) {
      latestSpotlight.className = "spotlight-empty";
      latestSpotlight.innerHTML = isAdmin
        ? "Belum ada foto. Buka tab <strong>Pengaturan</strong> untuk mengunggah kenangan pertama."
        : "Belum ada foto yang dibagikan.";
    } else {
      const [latestId, latest] = posts[0];
      latestSpotlight.className = "spotlight-card";
      latestSpotlight.innerHTML = `
        <img src="${escapeHtml(latest.image)}" alt="Kenangan terbaru" />
        <div class="spotlight-body">
          <span class="date-tag">${escapeHtml(latest.dateLabel || formatTime(latest.createdAt))}</span>
          <p class="spotlight-caption">${escapeHtml(latest.caption)}</p>
        </div>
      `;
      latestSpotlight.onclick = () => openPostDetail(latestId);
    }

    // Galeri Grid Pembuat
    const q = (gallerySearch.value || "").trim().toLowerCase();
    const filtered = q
      ? posts.filter(
          ([, p]) =>
            (p.caption || "").toLowerCase().includes(q) ||
            (p.dateLabel || "").toLowerCase().includes(q)
        )
      : posts;

    if (filtered.length === 0) {
      galleryGrid.innerHTML = `<div class="empty-box">${
        posts.length === 0
          ? "Galeri masih kosong."
          : "Tidak ada foto yang cocok dengan pencarian."
      }</div>`;
    } else {
      galleryGrid.innerHTML = filtered
        .map(([postId, p]) => {
          const cmtCount = Object.keys(commentsMap[postId] || {}).length;
          return `
            <article class="photo-tile reveal" data-open-post="${escapeHtml(postId)}">
              <img src="${escapeHtml(p.image)}" alt="${escapeHtml((p.caption || "").slice(0, 50))}" loading="lazy" />
              <div class="photo-tile-body">
                <div class="photo-tile-caption">${escapeHtml(p.caption)}</div>
                <div class="photo-tile-meta">
                  <span>${escapeHtml(p.dateLabel || formatTime(p.createdAt))}</span>
                  <span>${cmtCount} komentar</span>
                </div>
              </div>
            </article>`;
        })
        .join("");

      galleryGrid.querySelectorAll("[data-open-post]").forEach((el) => {
        el.addEventListener("click", () =>
          openPostDetail(el.getAttribute("data-open-post"))
        );
      });
      applyReveal(galleryGrid);
    }

    // Galeri Pengunjung
    if (vPhotos.length === 0) {
      visitorGalleryGrid.innerHTML = `<div class="empty-box">Belum ada foto dari pengunjung.</div>`;
    } else {
      visitorGalleryGrid.innerHTML = vPhotos
        .map(
          ([photoId, item]) => `
          <article class="photo-tile reveal" data-open-vphoto="${escapeHtml(photoId)}">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml((item.caption || "Foto pengunjung").slice(0, 50))}" loading="lazy" />
            <div class="photo-tile-body">
              <div class="photo-tile-caption"><strong>${escapeHtml(item.name || "Pengunjung")}</strong>${
                item.caption ? ` ${escapeHtml(item.caption)}` : ""
              }</div>
              <div class="photo-tile-meta">
                <span>${formatTime(item.createdAt)}</span>
              </div>
            </div>
          </article>`
        )
        .join("");

      visitorGalleryGrid.querySelectorAll("[data-open-vphoto]").forEach((el) => {
        el.addEventListener("click", () =>
          openVisitorPhotoDetail(el.getAttribute("data-open-vphoto"))
        );
      });
      applyReveal(visitorGalleryGrid);
    }

    // Timeline
    if (posts.length === 0) {
      timelineList.innerHTML = `<div class="empty-box">Belum ada cerita di timeline.</div>`;
    } else {
      timelineList.innerHTML = posts
        .map(([postId, p]) => {
          const cmtCount = Object.keys(commentsMap[postId] || {}).length;
          return `
            <article class="timeline-item reveal" data-open-post="${escapeHtml(postId)}">
              <img src="${escapeHtml(p.image)}" alt="Foto timeline" loading="lazy" />
              <div class="timeline-body">
                <span class="date-tag">${escapeHtml(p.dateLabel || formatTime(p.createdAt))}</span>
                <p>${escapeHtml(p.caption)}</p>
                <span class="hint">${cmtCount} komentar • Klik untuk membuka</span>
              </div>
            </article>`;
        })
        .join("");

      timelineList.querySelectorAll("[data-open-post]").forEach((el) => {
        el.addEventListener("click", () =>
          openPostDetail(el.getAttribute("data-open-post"))
        );
      });
      applyReveal(timelineList);
    }

    // Semua Pesan & Komentar
    const flatMessages = [];
    Object.entries(commentsMap || {}).forEach(([groupKey, group]) => {
      if (!group || typeof group !== "object") return;
      Object.entries(group).forEach(([cmtId, cmt]) => {
        flatMessages.push({
          postId: groupKey,
          cmtId,
          name: cmt.name,
          text: cmt.text,
          createdAt: cmt.createdAt || 0,
          isGuestbook: groupKey === GUESTBOOK_KEY
        });
      });
    });
    flatMessages.sort((a, b) => b.createdAt - a.createdAt);

    if (flatMessages.length === 0) {
      allMessagesList.innerHTML = `<div class="empty-box">Belum ada pesan yang masuk. Jadilah yang pertama menulis!</div>`;
    } else {
      allMessagesList.innerHTML = flatMessages
        .map(
          (m) => `
          <div class="message-card reveal">
            <div class="message-head">
              <span class="message-author">${escapeHtml(m.name)}</span>
              <span class="message-tag">${
                m.isGuestbook ? "Pesan langsung" : "Komentar foto"
              }</span>
            </div>
            <p class="message-text">${escapeHtml(m.text)}</p>
            <div class="message-foot">
              <span>${formatTime(m.createdAt)}</span>
              ${
                isAdmin
                  ? `<button class="danger-link" type="button" data-del-msg="${escapeHtml(
                      m.postId
                    )}|${escapeHtml(m.cmtId)}">Hapus</button>`
                  : ""
              }
            </div>
          </div>`
        )
        .join("");

      allMessagesList.querySelectorAll("[data-del-msg]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const [pId, cId] = btn.getAttribute("data-del-msg").split("|");
          deleteComment(pId, cId);
        });
      });
      applyReveal(allMessagesList);
    }

    if (activeDetailPostId) {
      if (postsMap[activeDetailPostId]) {
        renderDetailComments();
      } else {
        closeModal(detailModal);
      }
    }

    if (activeVisitorPhotoId && !visitorPhotosMap[activeVisitorPhotoId]) {
      closeModal(visitorPhotoModal);
    }
  }

  gallerySearch.addEventListener("input", renderAll);

  // Init Firebase
  firebase.initializeApp(cfg);
  auth = firebase.auth();
  db = firebase.database();

  db.ref(".info/connected").on("value", (snap) => {
    const online = snap.val() === true;
    connPill.classList.toggle("online", online);
    connText.textContent = online ? "Terhubung" : "Offline";
  });

  // Listen Profile
  db.ref("profile").on("value", (snap) => {
    const v = snap.val() || {};
    const title = v.title || DEFAULTS.title;
    const subtitle = v.subtitle || DEFAULTS.subtitle;
    const hTitle = v.homeTitle || DEFAULTS.homeTitle;
    const letter = v.letter || DEFAULTS.letter;
    const aTitle = v.aboutTitle || DEFAULTS.aboutTitle;
    const period = v.period || DEFAULTS.period;
    const author = v.author || DEFAULTS.author;

    brandTitle.textContent = title;
    brandSubtitle.textContent = subtitle;
    document.title = title;
    homeTitle.textContent = hTitle;
    homeLetter.textContent = letter;
    aboutTitle.textContent = aTitle;
    aboutText.textContent = DEFAULTS.aboutText;
    aboutPeriod.textContent = period;
    aboutAuthor.textContent = author;

    editTitleInput.value = title;
    editSubtitleInput.value = subtitle;
    editHomeTitleInput.value = hTitle;
    editLetterInput.value = letter;
    editPeriodInput.value = period;
    editAuthorInput.value = author;
  });

  // Listen Posts, Visitor Photos & Comments
  db.ref("posts").on("value", (snap) => {
    postsMap = snap.val() || {};
    renderAll();
  });

  db.ref("visitorPhotos").on("value", (snap) => {
    visitorPhotosMap = snap.val() || {};
    renderAll();
  });

  db.ref("comments").on("value", (snap) => {
    commentsMap = snap.val() || {};
    renderAll();
  });

  // Auth State
  auth.onAuthStateChanged(async (user) => {
    if (!user) {
      isAdmin = false;
      tabSettingsBtn.classList.add("hidden");
      openLoginBtn.classList.remove("hidden");
      logoutBtn.classList.add("hidden");
      if (document.getElementById("tab-pengaturan").classList.contains("active")) {
        switchTab("beranda");
      }
      renderAll();
      return;
    }

    try {
      const snap = await db.ref(`admins/${user.uid}`).once("value");
      isAdmin = snap.val() === true;
    } catch {
      isAdmin = false;
    }

    if (isAdmin) {
      tabSettingsBtn.classList.remove("hidden");
      openLoginBtn.classList.add("hidden");
      logoutBtn.classList.remove("hidden");
    } else {
      tabSettingsBtn.classList.add("hidden");
      openLoginBtn.classList.remove("hidden");
      logoutBtn.classList.add("hidden");
      alert("Akun ini bukan akun pembuat.");
      await auth.signOut();
    }
    renderAll();
  });

  // Login & Logout
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    loginError.textContent = "";
    loginSubmitBtn.disabled = true;
    try {
      await auth.signInWithEmailAndPassword(
        loginEmail.value.trim(),
        loginPassword.value
      );
      loginForm.reset();
      closeModal(loginModal);
      switchTab("pengaturan");
    } catch {
      loginError.textContent = "Email atau kata sandi salah.";
    } finally {
      loginSubmitBtn.disabled = false;
    }
  });

  logoutBtn.addEventListener("click", () => auth.signOut());

  // Visitor Photo Submit (add-only, strictly no edit/delete for public)
  visitorPhotoForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    vPhotoStatus.textContent = "";
    if (!visitorCompressedDataUrl) {
      vPhotoStatus.textContent = "Pilih foto terlebih dahulu.";
      return;
    }

    vPhotoSubmitBtn.disabled = true;
    vPhotoStatus.textContent = "Mengirim foto...";
    try {
      const payload = {
        image: visitorCompressedDataUrl,
        createdAt: Date.now()
      };
      const name = vPhotoName.value.trim();
      const caption = vPhotoCaption.value.trim();
      if (name) payload.name = name;
      if (caption) payload.caption = caption;

      await db.ref("visitorPhotos").push(payload);
      visitorPhotoForm.reset();
      visitorCompressedDataUrl = "";
      vPhotoPreviewWrap.classList.add("hidden");
      vPhotoStatus.textContent = "Foto berhasil dikirim!";
    } catch (err) {
      vPhotoStatus.textContent = "Gagal mengirim: " + err.message;
    } finally {
      vPhotoSubmitBtn.disabled = false;
    }
  });

  // Guestbook Submit
  guestbookForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    guestStatus.textContent = "";
    const name = guestName.value.trim();
    const text = guestText.value.trim();
    if (!name || !text) return;

    guestSubmitBtn.disabled = true;
    try {
      await db.ref(`comments/${GUESTBOOK_KEY}`).push({
        name,
        text,
        createdAt: Date.now()
      });
      guestbookForm.reset();
      guestStatus.textContent = "Pesan terkirim!";
    } catch (err) {
      guestStatus.textContent = "Gagal mengirim: " + err.message;
    } finally {
      guestSubmitBtn.disabled = false;
    }
  });

  // Upload Photo (Admin)
  uploadForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    if (!compressedDataUrl) {
      uploadStatus.textContent = "Pilih foto terlebih dahulu.";
      return;
    }

    uploadBtn.disabled = true;
    uploadStatus.textContent = "Mengunggah...";
    try {
      const payload = {
        image: compressedDataUrl,
        caption: captionInput.value.trim(),
        createdAt: Date.now()
      };
      const dateLabel = dateLabelInput.value.trim();
      if (dateLabel) payload.dateLabel = dateLabel;

      await db.ref("posts").push(payload);
      uploadForm.reset();
      compressedDataUrl = "";
      photoPreviewWrap.classList.add("hidden");
      uploadStatus.textContent = "Berhasil diunggah!";
    } catch (err) {
      uploadStatus.textContent = "Gagal mengunggah: " + err.message;
    } finally {
      uploadBtn.disabled = false;
    }
  });

  // Save Profile (Admin)
  profileForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    profileStatus.textContent = "Menyimpan...";
    try {
      await db.ref("profile").set({
        title: editTitleInput.value.trim(),
        subtitle: editSubtitleInput.value.trim(),
        homeTitle: editHomeTitleInput.value.trim(),
        letter: editLetterInput.value.trim(),
        aboutTitle: DEFAULTS.aboutTitle,
        period: editPeriodInput.value.trim() || DEFAULTS.period,
        author: editAuthorInput.value.trim() || DEFAULTS.author
      });
      profileStatus.textContent = "Pengaturan disimpan!";
    } catch (err) {
      profileStatus.textContent = "Gagal menyimpan: " + err.message;
    }
  });
})();
