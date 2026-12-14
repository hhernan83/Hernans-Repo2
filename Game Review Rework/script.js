(function () {
  "use strict";

  var STORAGE_KEY = "gameReviewRework.reviews.v1";

  /** Seed catalog used by search until a live games API is wired up. */
  var GAMES = [
    {
      id: "elden-ring",
      title: "Elden Ring",
      console: "PC",
      summary: "Open-world action RPG from FromSoftware. Explore the Lands Between and claim the Elden Throne.",
      image: "Images/istockphoto-1300036875-1024x1024.jpg",
    },
    {
      id: "zelda-totk",
      title: "The Legend of Zelda: Tears of the Kingdom",
      console: "Switch",
      summary: "Link returns to Hyrule with building tools, sky islands, and deep exploration.",
      image: "Images/th.jpg",
    },
    {
      id: "god-of-war-ragnarok",
      title: "God of War Ragnarok",
      console: "PS5",
      summary: "Kratos and Atreus face the end of the Norse world in a story-driven action adventure.",
      image: "Images/240_F_646923416_Yd0io2WOdxfLSAzjCwpw7GmVSGrlhO2w.jpg",
    },
    {
      id: "halo-infinite",
      title: "Halo Infinite",
      console: "Xbox",
      summary: "Master Chief battles the Banished across a massive open ring world.",
      image: "Images/240_F_509835036_268os1spV3mD3i88DEI7vTf56e37ypMC.jpg",
    },
    {
      id: "spider-man-2",
      title: "Marvel's Spider-Man 2",
      console: "PS5",
      summary: "Peter and Miles tag-team across New York against Venom and more.",
      image: "Images/240_F_653361801_frYiWjCQUGuux5fb8SktrGY3rIRNQ5VG.jpg",
    },
    {
      id: "starfield",
      title: "Starfield",
      console: "Xbox",
      summary: "Bethesda's space RPG of exploration, ships, and outpost building.",
      image: "Images/240_F_709174958_CtakkrTb5vp7KfmiJT8y6oq9PNjLaP0B.jpg",
    },
    {
      id: "hollow-knight",
      title: "Hollow Knight",
      console: "PC",
      summary: "Atmospheric Metroidvania through the ruined insect kingdom of Hallownest.",
      image: "Images/star1.jpg",
    },
    {
      id: "animal-crossing",
      title: "Animal Crossing: New Horizons",
      console: "Switch",
      summary: "Build your island getaway, decorate freely, and visit friends.",
      image: "Images/star2.jpg",
    },
  ];

  var selectedGameId = null;

  var searchForm = document.getElementById("search-form");
  var searchInput = document.getElementById("search");
  var statusMessage = document.getElementById("status-message");
  var resultsPanel = document.getElementById("results-panel");
  var resultsList = document.getElementById("results-list");
  var detailPanel = document.getElementById("detail-panel");
  var gameCover = document.getElementById("game-cover");
  var gameTitle = document.getElementById("game-title");
  var gameConsole = document.getElementById("game-console");
  var gameSummary = document.getElementById("game-summary");
  var reviewsList = document.getElementById("reviews-list");
  var reviewForm = document.getElementById("review-form");
  var reviewFeedback = document.getElementById("review-feedback");
  var consoleLinks = document.querySelectorAll("[data-console]");

  function loadReviewsStore() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return seedDefaultReviews();
      }
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") {
        return seedDefaultReviews();
      }
      return parsed;
    } catch (err) {
      return seedDefaultReviews();
    }
  }

  function seedDefaultReviews() {
    var seed = {
      "elden-ring": [
        {
          id: "seed-elden-1",
          reviewer: "Golden",
          rating: 5,
          text: "Huge world, tough fights, and endless secrets. Instant classic.",
          createdAt: "2025-05-20T15:00:00.000Z",
        },
      ],
      "zelda-totk": [
        {
          id: "seed-zelda-1",
          reviewer: "Noktor",
          rating: 5,
          text: "Building + exploration never gets old. Peak Switch adventure.",
          createdAt: "2025-05-21T18:30:00.000Z",
        },
      ],
    };
    saveReviewsStore(seed);
    return seed;
  }

  function saveReviewsStore(store) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  }

  function getReviewsForGame(gameId) {
    var store = loadReviewsStore();
    return Array.isArray(store[gameId]) ? store[gameId].slice() : [];
  }

  function saveReview(gameId, review) {
    var store = loadReviewsStore();
    if (!Array.isArray(store[gameId])) {
      store[gameId] = [];
    }
    store[gameId].unshift(review);
    saveReviewsStore(store);
  }

  function normalize(value) {
    return String(value || "")
      .trim()
      .toLowerCase();
  }

  function searchGames(query, consoleFilter) {
    var q = normalize(query);
    var platform = normalize(consoleFilter);

    return GAMES.filter(function (game) {
      var matchesQuery =
        !q ||
        normalize(game.title).indexOf(q) !== -1 ||
        normalize(game.summary).indexOf(q) !== -1 ||
        normalize(game.console).indexOf(q) !== -1;
      var matchesConsole = !platform || normalize(game.console) === platform;
      return matchesQuery && matchesConsole;
    });
  }

  function findGameById(id) {
    for (var i = 0; i < GAMES.length; i++) {
      if (GAMES[i].id === id) {
        return GAMES[i];
      }
    }
    return null;
  }

  function setStatus(message) {
    statusMessage.textContent = message;
  }

  function renderStars(rating) {
    var filled = Math.max(0, Math.min(5, Number(rating) || 0));
    var html = "";
    for (var i = 1; i <= 5; i++) {
      var cls = i <= filled ? "star-icon filled" : "star-icon empty";
      html += '<span class="' + cls + '" aria-hidden="true">★</span>';
    }
    return '<span class="stars-row" aria-label="' + filled + ' out of 5 stars">' + html + "</span>";
  }

  function formatDate(iso) {
    try {
      return new Date(iso).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch (err) {
      return "";
    }
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderResults(games) {
    resultsList.innerHTML = "";

    if (!games.length) {
      resultsPanel.hidden = true;
      setStatus("No games matched that search. Try another title or console.");
      return;
    }

    resultsPanel.hidden = false;
    setStatus(games.length + " game" + (games.length === 1 ? "" : "s") + " found. Select one to view reviews.");

    games.forEach(function (game) {
      var li = document.createElement("li");
      var button = document.createElement("button");
      button.type = "button";
      button.className = "result-item";
      button.dataset.gameId = game.id;
      button.innerHTML =
        '<span class="result-title">' +
        escapeHtml(game.title) +
        '</span><span class="result-console">' +
        escapeHtml(game.console) +
        "</span>";
      button.addEventListener("click", function () {
        selectGame(game.id);
      });
      li.appendChild(button);
      resultsList.appendChild(li);
    });
  }

  function renderReviews(gameId) {
    var reviews = getReviewsForGame(gameId);
    reviewsList.innerHTML = "";

    if (!reviews.length) {
      reviewsList.innerHTML = '<p class="empty-reviews">No reviews yet. Be the first to write one!</p>';
      return;
    }

    reviews.forEach(function (review) {
      var article = document.createElement("article");
      article.className = "review-card";
      article.innerHTML =
        "<header>" +
        '<strong class="reviewer-name">' +
        escapeHtml(review.reviewer) +
        "</strong>" +
        renderStars(review.rating) +
        '<time datetime="' +
        escapeHtml(review.createdAt) +
        '">' +
        escapeHtml(formatDate(review.createdAt)) +
        "</time>" +
        "</header>" +
        "<p>" +
        escapeHtml(review.text) +
        "</p>";
      reviewsList.appendChild(article);
    });
  }

  function selectGame(gameId) {
    var game = findGameById(gameId);
    if (!game) {
      setStatus("That game could not be found.");
      return;
    }

    selectedGameId = game.id;
    detailPanel.hidden = false;
    gameCover.src = game.image;
    gameCover.alt = game.title + " cover art";
    gameTitle.textContent = game.title;
    gameConsole.textContent = "Console: " + game.console;
    gameSummary.textContent = game.summary;
    reviewFeedback.textContent = "";
    reviewForm.reset();
    document.getElementById("review-rating").value = "3";
    renderReviews(game.id);
    setStatus("Showing " + game.title + ". Read reviews or save your own.");
    detailPanel.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function runSearch(query, consoleFilter) {
    selectedGameId = null;
    detailPanel.hidden = true;
    reviewFeedback.textContent = "";
    var matches = searchGames(query, consoleFilter);
    renderResults(matches);
  }

  searchForm.addEventListener("submit", function (event) {
    event.preventDefault();
    runSearch(searchInput.value, "");
  });

  consoleLinks.forEach(function (link) {
    link.addEventListener("click", function (event) {
      event.preventDefault();
      var platform = link.getAttribute("data-console") || "";
      searchInput.value = platform;
      runSearch("", platform);
    });
  });

  reviewForm.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!selectedGameId) {
      reviewFeedback.textContent = "Select a game before saving a review.";
      return;
    }

    var reviewer = document.getElementById("reviewer-name").value.trim();
    var rating = Number(document.getElementById("review-rating").value);
    var text = document.getElementById("review-text").value.trim();

    if (!reviewer || !text || !(rating >= 1 && rating <= 5)) {
      reviewFeedback.textContent = "Please fill in name, rating, and review text.";
      return;
    }

    var review = {
      id: "rev-" + Date.now(),
      reviewer: reviewer,
      rating: rating,
      text: text,
      createdAt: new Date().toISOString(),
    };

    saveReview(selectedGameId, review);
    renderReviews(selectedGameId);
    reviewForm.reset();
    document.getElementById("review-rating").value = "3";
    reviewFeedback.textContent = "Review saved.";
  });

  // Initial prompt state
  setStatus("Search for a game to see its cover and reviews.");
})();
