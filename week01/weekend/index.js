const search = async (query) => {
  try {
    const response = await fetch(
      `https://api.tvmaze.com/search/shows?q=${query}`,
    );
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.log("Κάτι πήγε στραβά:", error.message);
    return [];
  }
};

// Βήμα 2: καθάρισμα με map + destructuring
const clearResults = (data) => {
  return data.map(({ show }) => {
    const { name, premiered, rating, genres } = show;
    return {
      name,
      year: premiered?.slice(0, 4),
      rating: rating?.average ?? 0,
      genres,
    };
  });
};

// Βήμα 3 + 4: φίλτρο rating > 0 και ταξινόμηση φθίνουσα
// (το filter επιστρέφει ήδη νέο πίνακα, οπότε το sort δεν πειράζει το αρχικό)
const filterAndSort = (shows) => {
  return shows
    .filter((show) => show.rating > 0)
    .sort((a, b) => b.rating - a.rating);
};

// Βήμα 5: εκτύπωση με αριθμό και ⭐
const printInLine = (shows) => {
  const lines = shows.map(({ name, year, rating, genres }, index) => {
    return `${index + 1}. ${name} (${year}) ⭐ ${rating} – ${genres.join(", ")}`;
  });
  console.log(lines.join("\n"));
};

const bestShow = (shows) => {
  if (shows.length === 0) {
    return null;
  }
  return shows.reduce((best, show) => (show.rating > best.rating ? show : best));
};

const averageRating = (shows) => {
  if (shows.length === 0) {
    return 0;
  }
  const totalRating = shows.reduce((sum, show) => sum + show.rating, 0);
  return totalRating / shows.length;
};

const query = process.argv[2] || "star wars";
const data = await search(query);
const shows = filterAndSort(clearResults(data));
printInLine(shows);
const mesosOros = averageRating(shows);
if (mesosOros > 0) {
  console.log(`Μέσος όρος βαθμολογίας: ${mesosOros.toFixed(2)}`);
}
const best = bestShow(shows);
if (best) {
  console.log(`Καλύτερη σειρά: ${best.name} (${best.year}) ⭐ ${best.rating}`);
}
