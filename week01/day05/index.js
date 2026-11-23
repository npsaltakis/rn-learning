//erotima 1
const wait = (ms) => {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
};

const run = async () => {
  console.log("3");
  await wait(1000);
  console.log("2");
  await wait(1000);
  console.log("1");
  await wait(1000);
  console.log("Πάμε!");
};
//run();

//erotima 2,3
const searchShows = async (query) => {
  const response = await fetch(
    `https://api.tvmaze.com/search/shows?q=${query}`,
  );
  //console.log(response);
  const data = await response.json();
  return data;
};

const erotima3 = async () => {
  const shows = await searchShows("star wars");
  let info = shows.map((show) => {
    return {
      name: show.show.name,
    };
  });
  console.log(info);
};

//erotima3();

//erotima 4
const erotima4 = async () => {
  const shows = await searchShows("star wars");
  console.log(
    shows[0].show.name +
      " " +
      shows[0].show.language +
      " " +
      (shows[0].show.rating?.average ?? "No rating"),
  );
};
//erotima4();

//erotima 5
const erotima5 = async () => {
  try {
    const response = await fetch("https://api.tvmaze.com/s/shows?q=rocky");
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    console.log(data[0].show.name);
  } catch (error) {
    console.log("Κάτι πήγε στραβά:", error.message);
  }
};
//erotima5();

//erotima6
const erotima6 = async () => {
  const [rocky, rambo] = await Promise.all([
    searchShows("rocky"),
    searchShows("rambo"),
  ]);
  console.log("rocky:", rocky.length, "rambo:", rambo.length);
};

erotima6();