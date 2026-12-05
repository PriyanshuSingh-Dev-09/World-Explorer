const countriesBox = document.getElementById("countries");
const message = document.getElementById("message");
const searchInput = document.getElementById("search");
const regionSelect = document.getElementById("region");
const sortSelect = document.getElementById("sort");
const showFavoritesBtn = document.getElementById("showFavorites");
const country1 = document.getElementById("country1");
const country2 = document.getElementById("country2");
const compareBtn = document.getElementById("compareBtn");
const closeCompare = document.getElementById("closeCompare");
const comparison = document.getElementById("comparison");
const refreshBtn = document.getElementById("refreshBtn");

let countries = [];
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
let showingFavorites = false;


// Fetch Countries
async function getCountries() {
    message.textContent = "Loading countries...";
    countriesBox.innerHTML = "";
    countries = [];

    country1.innerHTML = '<option value="">Select Country 1</option>';
    country2.innerHTML = '<option value="">Select Country 2</option>';

    try {
        const response = await fetch("https://countries.dev/countries?full=true");

        if (!response.ok) {
            throw new Error("Failed to load countries");
        }

        countries = await response.json();

        countries.forEach(function(country) {
            country1.innerHTML += `<option>${country.name}</option>`;
            country2.innerHTML += `<option>${country.name}</option>`;
        });

        filterCountries();

    } catch (error) {
        console.log(error);
        message.textContent = "Unable to load countries. Please try again.";
    }
}


// Show Country Cards
function showCountries(data) {
    countriesBox.innerHTML = "";

    if (data.length === 0) {
        message.textContent = "No countries found!";
        return;
    }

    message.textContent = "";

    data.forEach(function(country) {

        const currency = Object.values(country.currencies || {})
            .map(function(item) {
                return typeof item === "object" ? item.name : item;
            })
            .filter(Boolean)
            .join(", ") || "N/A";

        const languages = Object.values(country.languages || {})
            .map(function(item) {
                return typeof item === "object" ? item.name : item;
            })
            .filter(Boolean)
            .join(", ") || "N/A";

        // Border Countries
        let borders = "No border countries listed";

        if (country.borders && country.borders.length > 0) {
            borders = country.borders.map(function(code) {

                const borderCountry = countries.find(function(item) {
                    return item.cca3 === code ||
                        item.alpha3Code === code ||
                        item.code === code ||
                        item.name === code;
                });

                const name = borderCountry ? borderCountry.name : code;

                return `<button class="border-btn bg-blue-100/55 text-blue-800 px-2 py-1 rounded m-1"
                    data-name="${borderCountry ? name : ""}"
                    data-code="${borderCountry ? "" : code}">
                    ${name}
                </button>`;

            }).join("");
        }

        // Country Card
        const card = document.createElement("div");

        card.className = "bg-white/20 p-5 rounded-xl shadow self-start w-full min-w-0 box-border";

        card.innerHTML = `
            <img src="${country.flags?.svg || ""}"
                alt="${country.name} flag"
                class="w-full h-32 object-contain mb-4">

            <h3 class="text-xl font-bold mb-2">${country.name}</h3>

            <p class="mb-1">🏙️ Capital: ${country.capital || "N/A"}</p>

            <p class="mb-1">👥 Population:
                ${country.population != null ? country.population.toLocaleString() : "N/A"}
            </p>

            <p class="mb-1">🌍 Region: ${country.region || "N/A"}</p>

            <p class="mb-3">📏 Area:
                ${country.area != null ? country.area.toLocaleString() + " km²" : "N/A"}
            </p>

            <button class="details-btn bg-blue-600/55 text-white px-3 py-2 rounded-lg w-full mb-2">
                View Details
            </button>

            <button class="favorite-btn bg-red-500/55 text-white px-3 py-2 rounded-lg w-full mb-2"
                data-name="${country.name}">
                ${favorites.includes(country.name) ? "❤️ Remove Favorite" : "❤️ Add to Favorites"}
            </button>

            <div class="details hidden border-t pt-3 mt-2">
                <p class="mb-2">💰 Currency: ${currency}</p>
                <p class="mb-2">🗣️ Languages: ${languages}</p>
                <p class="mb-2">🗺️ Border Countries:<br>${borders}</p>

                <a href="${country.maps?.googleMaps || "#"}" target="_blank"
                    class="inline-block bg-green-600/55 text-white px-3 py-2 rounded-lg mt-2">
                    View Map
                </a>
            </div>
        `;

        countriesBox.appendChild(card);
    });
}


// Search, Filter and Sort
function filterCountries() {
    const searchText = searchInput.value.toLowerCase();
    const region = regionSelect.value;
    const sort = sortSelect.value;

    let filteredCountries = countries.filter(function(country) {
        return country.name.toLowerCase().includes(searchText) &&
            (!region || country.region === region) &&
            (!showingFavorites || favorites.includes(country.name));
    });

    if (sort === "population") {
        filteredCountries.sort(function(a, b) {
            return (b.population || 0) - (a.population || 0);
        });
    }

    if (sort === "area") {
        filteredCountries.sort(function(a, b) {
            return (b.area || 0) - (a.area || 0);
        });
    }

    showCountries(filteredCountries);
}


// Search and Filter Events
searchInput.addEventListener("input", filterCountries);
regionSelect.addEventListener("change", filterCountries);
sortSelect.addEventListener("change", filterCountries);


// Show Favorites
showFavoritesBtn.addEventListener("click", function() {
    showingFavorites = !showingFavorites;

    showFavoritesBtn.textContent = showingFavorites
        ? "🌍 Show All Countries"
        : "❤️ Show Favorites";

    filterCountries();
});


// Event Delegation
countriesBox.addEventListener("click", function(event) {

    // Favorite Button
    const favoriteBtn = event.target.closest(".favorite-btn");

    if (favoriteBtn) {
        const name = favoriteBtn.dataset.name;

        if (favorites.includes(name)) {
            favorites = favorites.filter(function(item) {
                return item !== name;
            });
        } else {
            favorites.push(name);
        }

        localStorage.setItem("favorites", JSON.stringify(favorites));
        filterCountries();
        return;
    }

    // Details Button
    const detailsBtn = event.target.closest(".details-btn");

    if (detailsBtn) {
        const details = detailsBtn.nextElementSibling.nextElementSibling;

        details.classList.toggle("hidden");

        detailsBtn.textContent = details.classList.contains("hidden")
            ? "View Details"
            : "Hide Details";

        return;
    }

    // Border Country Button
    const borderBtn = event.target.closest(".border-btn");

    if (borderBtn) {
        const name = borderBtn.dataset.name;
        const code = borderBtn.dataset.code;

        const borderCountry = countries.find(function(country) {
            return country.name === name ||
                country.cca3 === code ||
                country.alpha3Code === code ||
                country.code === code;
        });

        if (borderCountry) {
            searchInput.value = borderCountry.name;
            regionSelect.value = "";
            showingFavorites = false;
            showFavoritesBtn.textContent = "❤️ Show Favorites";

            filterCountries();
            countriesBox.scrollIntoView({ behavior: "smooth" });
        } else {
            message.textContent = "Is country ka matching data API mein nahi mila.";
        }
    }
});


// Compare Countries
compareBtn.addEventListener("click", function() {
    const first = countries.find(function(country) {
        return country.name === country1.value;
    });

    const second = countries.find(function(country) {
        return country.name === country2.value;
    });

    if (!first || !second) {
        comparison.innerHTML = '<p class="text-red-600">Please select both countries.</p>';
        closeCompare.classList.remove("hidden");
        return;
    }

    if (first.name === second.name) {
        comparison.innerHTML = '<p class="text-red-600">Please select two different countries.</p>';
        closeCompare.classList.remove("hidden");
        return;
    }

    comparison.innerHTML = [first, second].map(function(country) {
        return `
            <div class="bg-blue-50/55 border border-blue-200 p-5 rounded-xl shadow-sm">
                <h3 class="text-xl font-bold text-blue-900 mb-3">${country.name}</h3>
                <p class="mb-2">👥 Population: ${country.population != null ? country.population.toLocaleString() : "N/A"}</p>
                <p class="mb-2">🏙️ Capital: ${country.capital || "N/A"}</p>
                <p class="mb-2">🌍 Region: ${country.region || "N/A"}</p>
                <p>📏 Area: ${country.area != null ? country.area.toLocaleString() + " km²" : "N/A"}</p>
            </div>
        `;
    }).join("");

    closeCompare.classList.remove("hidden");
});


// Close Comparison
closeCompare.addEventListener("click", function() {
    comparison.innerHTML = "";
    closeCompare.classList.add("hidden");
});


// Refresh Countries
refreshBtn.addEventListener("click", function() {
    searchInput.value = "";
    regionSelect.value = "";
    sortSelect.value = "";

    showingFavorites = false;
    showFavoritesBtn.textContent = "❤️ Show Favorites";

    comparison.innerHTML = "";
    closeCompare.classList.add("hidden");

    getCountries();
});


// Load Countries
getCountries();