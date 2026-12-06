
import {
  auth,
  db,
  ADMIN_UID,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  query,
  orderBy,
  serverTimestamp
} from "./firebase-config.js";

const loginPanel = document.getElementById("loginPanel");
const dashboardPanel = document.getElementById("dashboardPanel");
const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");

let currentUser = null;

function showLogin() {
  loginPanel.hidden = false;
  dashboardPanel.hidden = true;
}

function showDashboard() {
  loginPanel.hidden = true;
  dashboardPanel.hidden = false;
}

onAuthStateChanged(auth, async user => {
  if (!user) {
    currentUser = null;
    showLogin();
    return;
  }

  if (!ADMIN_UID || user.uid !== ADMIN_UID) {
    await signOut(auth);
    loginError.textContent = "Akun ini tidak memiliki izin admin.";
    showLogin();
    return;
  }

  currentUser = user;
  showDashboard();
  await refreshDashboard();
});

loginForm.addEventListener("submit", async event => {
  event.preventDefault();

  const button = document.getElementById("loginButton");
  button.disabled = true;
  button.textContent = "Memeriksa...";
  loginError.textContent = "";

  try {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    await signInWithEmailAndPassword(auth, email, password);
  } catch (error) {
    console.error(error);
    loginError.textContent = "Login gagal. Periksa email dan kata sandi.";
  } finally {
    button.disabled = false;
    button.textContent = "Masuk ke Dashboard";
  }
});

document.getElementById("logoutButton").addEventListener("click", async () => {
  await signOut(auth);
});

document.querySelectorAll(".side-link").forEach(button => {
  button.addEventListener("click", async () => {
    document.querySelectorAll(".side-link").forEach(item => item.classList.remove("active"));
    button.classList.add("active");

    const tab = button.dataset.tab;

    document.querySelectorAll(".tab-panel").forEach(panel => {
      panel.hidden = true;
    });

    document.getElementById(`${tab}Panel`).hidden = false;

    if (tab === "projects") await loadProjects();
    if (tab === "messages") await loadMessages();
  });
});

async function refreshDashboard() {
  await loadProjects();
  await loadMessages();
}

async function loadProjects() {
  const list = document.getElementById("projectList");
  list.innerHTML = '<p class="empty-message">Memuat portofolio...</p>';

  try {
    const snapshot = await getDocs(
      query(collection(db, "projects"), orderBy("createdAt", "desc"))
    );

    document.getElementById("projectCount").textContent = snapshot.size;
    list.innerHTML = "";

    if (snapshot.empty) {
      list.innerHTML = '<p class="empty-message">Belum ada proyek. Tambahkan proyek pertamamu.</p>';
      return;
    }

    snapshot.forEach(item => {
      const project = item.data();
      const article = document.createElement("article");
      article.className = "admin-item";

      const info = document.createElement("div");
      const title = document.createElement("h3");
      const description = document.createElement("p");

      title.textContent = project.title || "Tanpa judul";
      description.textContent = `${project.category || ""} — ${project.description || ""}`;
      info.append(title, description);

      const removeButton = document.createElement("button");
      removeButton.className = "delete-button";
      removeButton.textContent = "Hapus";

      removeButton.addEventListener("click", async () => {
        if (!confirm("Hapus proyek ini?")) return;

        try {
          await deleteDoc(doc(db, "projects", item.id));
          await loadProjects();
        } catch (error) {
          console.error(error);
          alert("Proyek gagal dihapus.");
        }
      });

      article.append(info, removeButton);
      list.append(article);
    });
  } catch (error) {
    console.error(error);
    list.innerHTML = '<p class="empty-message">Gagal memuat portofolio. Periksa konfigurasi dan aturan Firebase.</p>';
  }
}

document.getElementById("projectForm").addEventListener("submit", async event => {
  event.preventDefault();

  if (!currentUser || currentUser.uid !== ADMIN_UID) return;

  const button = document.getElementById("projectSubmit");
  const status = document.getElementById("projectStatus");

  button.disabled = true;
  button.textContent = "Menyimpan...";
  status.textContent = "";

  const project = {
    title: document.getElementById("projectTitle").value.trim(),
    category: document.getElementById("projectCategory").value.trim(),
    image: document.getElementById("projectImage").value.trim(),
    link: document.getElementById("projectLink").value.trim(),
    description: document.getElementById("projectDescription").value.trim(),
    createdAt: serverTimestamp()
  };

  try {
    await addDoc(collection(db, "projects"), project);
    document.getElementById("projectForm").reset();
    status.textContent = "Proyek berhasil disimpan.";
    await loadProjects();
  } catch (error) {
    console.error(error);
    status.textContent = "Gagal menyimpan proyek. Periksa aturan Firebase.";
  } finally {
    button.disabled = false;
    button.textContent = "Simpan proyek";
  }
});

async function loadMessages() {
  const list = document.getElementById("messageList");
  list.innerHTML = '<p class="empty-message">Memuat pesan...</p>';

  try {
    const snapshot = await getDocs(
      query(collection(db, "messages"), orderBy("createdAt", "desc"))
    );

    document.getElementById("messageCount").textContent = snapshot.size;
    list.innerHTML = "";

    if (snapshot.empty) {
      list.innerHTML = '<p class="empty-message">Belum ada pesan pelanggan.</p>';
      return;
    }

    snapshot.forEach(item => {
      const message = item.data();
      const article = document.createElement("article");
      article.className = "admin-item";

      const info = document.createElement("div");
      const title = document.createElement("h3");
      const detail = document.createElement("p");

      title.textContent = `${message.nama || "Tanpa nama"} — ${message.layanan || "Layanan tidak disebutkan"}`;
      detail.textContent = `${message.email || ""} | ${message.pesan || ""}`;
      info.append(title, detail);

      article.append(info);
      list.append(article);
    });
  } catch (error) {
    console.error(error);
    list.innerHTML = '<p class="empty-message">Gagal memuat pesan. Periksa aturan Firebase.</p>';
  }
}
