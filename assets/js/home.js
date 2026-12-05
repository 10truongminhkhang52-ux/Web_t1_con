// ===== Trang danh sách phim =====
const user = requireLogin();
document.getElementById("userName").textContent = user.name;
document.getElementById("logoutBtn").onclick = logout;

const LIMIT = 6; // mỗi trang 6 phim
let page = 1;    // trang hiện tại

const movieList = document.getElementById("movieList");
const pagination = document.getElementById("pagination");
const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("search");
const genreSelect = document.getElementById("genre");
const sortSelect = document.getElementById("sort");

// 1) Lấy thể loại để đổ vào ô <select>
async function loadGenres() {
  const genres = await callApi("/genres");
  for (const g of genres) {
    genreSelect.innerHTML += `<option value="${g.id}">${esc(g.name)}</option>`;
  }
}

// 2) Phim nổi bật = phim có điểm cao nhất (chỉ lấy 1 phim)
async function loadFeatured() {
  const movies = await callApi("/movies?_sort=rating&_order=desc&_limit=1");
  const m = movies[0];
  document.getElementById("featured").innerHTML = `
    <div class="top">
      <img src="${esc(m.poster)}" alt="${esc(m.title)}">
      <div>
        <h3>${esc(m.title)}</h3>
        <small>${m.year} • ${m.duration} phút</small>
      </div>
    </div>
    <div class="bar-label"><span>Điểm đánh giá</span><b>${m.rating}/10</b></div>
    <div class="bar"><span style="width: ${m.rating * 10}%"></span></div>
    <a class="btn" href="movie.html?id=${m.id}">Xem chi tiết →</a>`;
}

// 3) Danh sách phim: ghép các điều kiện lọc vào đường dẫn API
async function loadMovies() {
  movieList.innerHTML = '<p class="status">Đang tải...</p>';

  // "rating_desc" -> tách thành ["rating", "desc"]
  const sort = sortSelect.value.split("_");

  let url = `/movies?_expand=genre&_page=${page}&_limit=${LIMIT}&_sort=${sort[0]}&_order=${sort[1]}`;
  if (searchInput.value.trim() !== "") {
    url += "&q=" + encodeURIComponent(searchInput.value.trim());
  }
  if (genreSelect.value !== "") {
    url += "&genreId=" + genreSelect.value;
  }

  try {
    const res = await fetch(API_URL + url);
    const total = res.headers.get("X-Total-Count"); // tổng số phim (json-server trả về trong header)
    const movies = await res.json();

    showMovies(movies);
    showPagination(Math.ceil(total / LIMIT));
  } catch (err) {
    movieList.innerHTML = '<p class="status">Không gọi được API. Bạn đã chạy json-server chưa?</p>';
    pagination.innerHTML = "";
  }
}

function showMovies(movies) {
  if (movies.length === 0) {
    movieList.innerHTML = '<p class="status">Không tìm thấy phim nào.</p>';
    return;
  }
  let html = "";
  for (const m of movies) {
    html += `
      <a class="movie g${m.genreId}" href="movie.html?id=${m.id}">
        <img src="${esc(m.poster)}" alt="${esc(m.title)}">
        <div class="info">
          <div class="title-row">
            <h3>${esc(m.title)}</h3>
            <span class="rating">★ ${m.rating}</span>
          </div>
          <p class="by">by ${esc(m.director)}</p>
          <div class="meta"><span>📅 ${m.year}</span><span>⏱ ${m.duration} phút</span></div>
          <span class="tag">${esc(m.genre.name)}</span>
        </div>
      </a>`;
  }
  movieList.innerHTML = html;
}

function showPagination(totalPages) {
  let html = "";
  if (totalPages > 1) {
    for (let i = 1; i <= totalPages; i++) {
      html += `<button class="${i === page ? "active" : ""}" onclick="goToPage(${i})">${i}</button>`;
    }
  }
  pagination.innerHTML = html;
}

function goToPage(n) {
  page = n;
  loadMovies();
}

// Tìm kiếm / đổi bộ lọc -> quay về trang 1 và gọi lại API
searchForm.addEventListener("submit", function (e) {
  e.preventDefault();
  page = 1;
  loadMovies();
});
genreSelect.onchange = function () { page = 1; loadMovies(); };
sortSelect.onchange = function () { page = 1; loadMovies(); };

// Chạy khi mở trang
loadGenres();
loadFeatured();
loadMovies();