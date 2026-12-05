// ===== Trang chi tiết phim =====
const user = requireLogin();
document.getElementById("userName").textContent = user.name;
document.getElementById("logoutBtn").onclick = logout;

// Lấy id trên thanh địa chỉ: movie.html?id=3  ->  "3"
const movieId = new URLSearchParams(location.search).get("id");
const content = document.getElementById("content");
let favoriteId = null; // có giá trị = user đã yêu thích phim này

async function loadMovie() {
  try {
    // 1 request lấy phim + thể loại + các đánh giá
    const movie = await callApi(`/movies/${movieId}?_expand=genre&_embed=reviews`);

    // Kiểm tra user hiện tại đã yêu thích phim này chưa
    const favs = await callApi(`/favorites?userId=${user.id}&movieId=${movieId}`);
    favoriteId = favs.length > 0 ? favs[0].id : null;

    showMovie(movie);
  } catch (err) {
    content.innerHTML = '<p class="status">Không tải được phim (phim không tồn tại hoặc chưa chạy json-server).</p>';
  }
}

function showMovie(m) {
  // Điểm sao trung bình của các đánh giá
  let sum = 0;
  for (const r of m.reviews) sum += r.stars;
  const avg = m.reviews.length > 0 ? (sum / m.reviews.length).toFixed(1) : "0";

  let reviewsHtml = '<p class="status">Chưa có đánh giá nào. Hãy là người đầu tiên!</p>';
  if (m.reviews.length > 0) {
    reviewsHtml = m.reviews.map(reviewHtml).join("");
  }

  content.innerHTML = `
    <div class="card detail">
      <img src="${esc(m.poster)}" alt="${esc(m.title)}">
      <div>
        <h1>${esc(m.title)}</h1>
        <div class="meta">
          <span>📅 ${m.year}</span>
          <span>⏱ ${m.duration} phút</span>
          <span>🎭 ${esc(m.genre.name)}</span>
          <span>🎬 ${esc(m.director)}</span>
        </div>
        <p class="desc">${esc(m.description)}</p>
        <div class="bar-label"><span>Điểm đánh giá</span><b>${m.rating}/10</b></div>
        <div class="bar"><span style="width: ${m.rating * 10}%"></span></div>
        <button class="btn ${favoriteId ? "pink" : ""}" onclick="toggleFavorite()">
          ${favoriteId ? "💔 Bỏ yêu thích" : "❤️ Thêm vào yêu thích"}
        </button>
      </div>
    </div>

    <div class="section">
      <h2>Khán giả nói gì? <small>(${avg}/5 • ${m.reviews.length} đánh giá)</small></h2>
      <div id="reviews">${reviewsHtml}</div>

      <form class="card review-form" onsubmit="addReview(event)">
        <h3>Viết đánh giá của bạn</h3>
        <div class="row">
          <div>
            <label for="stars">Số sao</label>
            <select id="stars">
              <option value="5">5 sao</option><option value="4">4 sao</option>
              <option value="3">3 sao</option><option value="2">2 sao</option><option value="1">1 sao</option>
            </select>
          </div>
          <div>
            <label for="comment">Nhận xét</label>
            <input id="comment" required maxlength="200" placeholder="Bạn thấy phim thế nào?">
          </div>
          <button class="btn" type="submit">Gửi</button>
        </div>
      </form>
    </div>`;
}

function reviewHtml(r) {
  const stars = "★".repeat(r.stars) + "☆".repeat(5 - r.stars);
  // Chỉ hiện nút xoá với đánh giá do chính mình viết
  const deleteBtn = r.userId === user.id
    ? `<button class="btn pink small" onclick="deleteReview(${r.id})">Xoá</button>`
    : "";
  return `
    <div class="review">
      <div class="top">
        <span class="avatar">${esc(r.userName.charAt(0).toUpperCase())}</span>
        <div class="name">${esc(r.userName)}<small>${stars}</small></div>
        ${deleteBtn}
      </div>
      <p>${esc(r.comment)}</p>
    </div>`;
}

// Yêu thích: đã có -> DELETE, chưa có -> POST
async function toggleFavorite() {
  try {
    if (favoriteId) {
      await callApi("/favorites/" + favoriteId, { method: "DELETE" });
    } else {
      const data = { userId: user.id, movieId: Number(movieId) };
      await callApi("/favorites", { method: "POST", body: JSON.stringify(data) });
    }
    loadMovie(); // tải lại để cập nhật nút
  } catch (err) {
    alert("Có lỗi xảy ra, thử lại sau nhé!");
  }
}

// Thêm đánh giá: POST /reviews
async function addReview(e) {
  e.preventDefault();
  const data = {
    movieId: Number(movieId),
    userId: user.id,
    userName: user.name,
    stars: Number(document.getElementById("stars").value),
    comment: document.getElementById("comment").value.trim(),
  };
  try {
    await callApi("/reviews", { method: "POST", body: JSON.stringify(data) });
    loadMovie();
  } catch (err) {
    alert("Có lỗi xảy ra, thử lại sau nhé!");
  }
}

// Xoá đánh giá: DELETE /reviews/:id
async function deleteReview(id) {
  if (!confirm("Xoá đánh giá này?")) return;
  try {
    await callApi("/reviews/" + id, { method: "DELETE" });
    loadMovie();
  } catch (err) {
    alert("Có lỗi xảy ra, thử lại sau nhé!");
  }
}

loadMovie();