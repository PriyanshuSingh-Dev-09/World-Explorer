const countriesBox = document.getElementById("counteries");
const searchinput = document.getElementById("message");
const regionSelect = document.getElementById("search");
const sortSelect = document.getElementById("region");
const showFavoriteBtn = document.getElementById("showFavorites");
const country1 = document.getElementById("country1"); 
const country2 = document.getElementById("country2");
const compareBtn = document.getElementById("compareBtn");
const closeCompare = document.getElementById("closeCompare");
const comparison = document.getElementById("comparison");
const refreshBtn = document.getElementById("refreshBtn");


let countries = [];
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
let showingFavorites = false;


//Fetch Countries
async function getCountries() {
    Message.textContent = "Loading countries...";
    countriesBox.innerHTML = "";
    countries = [];

    country1.innerHTML = '<option value="">Select Country 1</option>';
    country2.innerHTML = '<option value="">Select Country 2<option/>';

    try {
        const response = await fetch("https://countries.dev/countries?full=true");

        if(!response.ok) {
            throw new Error("Failed to load countries");
        }

        countries = await response.json();

        countries.forEach(function(country) {
            country1.innerHTML += `<option>${country.name}</option>`;
            country2.innerHTML += `<option>${country.name}</option>`;
        });

        filterCountries();

    }catch (error) {
        console.log(error);
        message.textContent = "Unable to load countries.Please try again.";
    }
}

//Show Country Cards 
