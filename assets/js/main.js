import { courses } from "./mocks.js";

const TEMPLATE_CARD = document.querySelector("#template-card").content;
const TEMPLATE_FILTER_ITEM = document.querySelector("#template-tabs").content;
const coursesGrid = document.querySelector(".courses__grid");
const coursesTabs = document.querySelector(".courses__filter");
const search = document.querySelector(".courses__search input");
const loadMoreBtn = document.querySelector(".load-btn");

const state = {
  activeFilter: "All",
  searchQuery: "",
  filters: { All: courses.length },
  limit: 9,
};

function createCard(course) {
  const cardFragment = TEMPLATE_CARD.cloneNode(true);
  const cardElement = cardFragment.querySelector(".card");

  const img = document.createElement("img");
  img.src = course.image;
  img.alt = course.name;
  img.loading = "lazy";

  const badge = cardElement.querySelector(".card__badge");
  badge.textContent = course.category.name;

  badge.style.backgroundColor = course.category.color;
  cardElement.querySelector(".card__title").textContent = course.name;
  cardElement.querySelector(".card__price").textContent = `$${course.price}`;
  cardElement.querySelector(".card__speaker").textContent = `by ${course.speaker}`;
  cardElement.querySelector(".card__image").appendChild(img);

  return cardFragment;
}

function cardsRender(coursesArr) {
  coursesGrid.innerHTML = "";

  if (!coursesArr.length) {
    coursesGrid.innerHTML = '<p class="empty-state">Courses not found</p>';
    return;
  }

  coursesArr.slice(0, state.limit).forEach((cours) => coursesGrid.appendChild(createCard(cours)));
}

function createFilters(name, count) {
  const filterFragment = TEMPLATE_FILTER_ITEM.cloneNode(true);
  const filterElement = filterFragment.querySelector(".filter__item");
  const filterName = filterElement.querySelector(".filter__name");
  const filterCount = filterElement.querySelector(".filter__count");

  filterName.textContent = name;
  filterCount.textContent = count;

  if (name === state.activeFilter) filterElement.classList.add("active");

  filterElement.addEventListener("click", () => heandlerFilter(name));

  return filterFragment;
}

function renderFilters() {
  const filtersContainer = coursesTabs.querySelector(".filter__list");

  courses.forEach((cours) => {
    state.filters[cours.category.name] = (state.filters[cours.category.name] || 0) + 1;
  });

  Object.entries(state.filters).forEach(([name, count]) => {
    const filterElement = createFilters(name, count);
    filtersContainer.appendChild(filterElement);
  });
}

function updateFilterClass() {
  const filterItems = coursesTabs.querySelectorAll(".filter__item");

  filterItems.forEach((item) => {
    item.classList.toggle("active", item.querySelector(".filter__name").textContent === state.activeFilter);
  });
}

function heandlerFilter(name) {
  state.activeFilter = name;
  updateFilterClass();
  applyFiters();
}

function heandlerSearch(event) {
  state.searchQuery = event.target.value.trim().toLowerCase();
  applyFiters();
}

function applyFiters() {
  let filteredCourses = courses;

  if (state.activeFilter !== "All") {
    filteredCourses = filteredCourses.filter((cours) => cours.category.name === state.activeFilter);
  }

  if (state.searchQuery) {
    filteredCourses = filteredCourses.filter((cours) => cours.name.toLowerCase().includes(state.searchQuery));
  }

  cardsRender(filteredCourses);
}

function heandlerLoadMore(event) {
  event.preventDefault();
  event.target.classList.add("active");
  if (state.limit + 9 > courses.length) {
    state.limit = courses.length;
  } else {
    state.limit = state.limit + 9;
  }
  applyFiters();
  event.target.classList.remove("active");
}

function setupEvent() {
  search.addEventListener("input", debounce(heandlerSearch, 500));
  loadMoreBtn.addEventListener("click", heandlerLoadMore);
}

function debounce(fn, daly) {
  let timer;

  return function (...args) {
    clearTimeout(timer);

    timer = setTimeout(() => fn(...args), daly);
  };
}

function initializeApp() {
  renderFilters();
  cardsRender(courses);
  setupEvent();
}

initializeApp();
