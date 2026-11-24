type Genre = 'Action' | 'Comedy' | 'Drama' | 'Fantasy';
type Movie = {
    title: string;
    year: number;
    genre: Genre;
    tagline?: string;
    rating?: number;
};

let movies: Movie[] = [
    {
        title: 'Inception',
        year: 2010,
        genre: 'Action',
        tagline: 'Your mind is the scene of the crime.',
        rating: 8.8,
    },
    {
        title: 'The Grand Budapest Hotel',
        year: 2014,
        genre: 'Comedy',
        tagline: 'A story about a legendary concierge at a famous European hotel.',
        rating: 8.1,
    },
    {
        title: 'The Shawshank Redemption',
        year: 1994,
        genre: 'Drama',
        tagline: 'Fear can hold you prisoner. Hope can set you free.',
        rating: 9.3,
    }
]

type LoadState =
    | { status: "loading" }
    | { status: "error"; message: string }
    | { status: "success"; data: string[] };

const render = (state: LoadState): string => {
    if (state.status === "loading") {
        return "Φόρτωση…";
    }
    if (state.status === "error") {
        return `Σφάλμα: ${state.message}`; // το message υπάρχει μόνο εδώ
    }
    return state.data.join(", ");        // και το data μόνο εδώ
};

const describe = (movie: Movie): string => {
    const { title, year, genre, tagline, rating } = movie;
    const ratingText = rating ?? 'χωρίς βαθμολογία';
    const taglineText = tagline ? ` "${tagline}"` : '';
    return `${title} (${year}) - ${genre} - ${ratingText}${taglineText}`;
};

const filterByGenre = (movies: Movie[], genre: Genre): Movie[] => {
    const findMovies: Movie[] = movies.filter((m) => m.genre === genre);
    return findMovies;
};

movies.forEach((m) => console.log(describe(m)));

// Βήμα 4
filterByGenre(movies, 'Drama').forEach((m) => console.log(describe(m)));
// filterByGenre(movies, 'Horror');

// Βήμα 5
console.log(render({ status: 'loading' }));
console.log(render({ status: 'error', message: 'Δεν βρέθηκε' }));
console.log(render({ status: 'success', data: movies.map((m) => m.title) }));

// Βημα 6
const formatId = (id: number | string): string => {
    if (typeof id === 'number') {
        return `#${String(id).padStart(4, '0')}`;
    }
    return id.toUpperCase();
};

console.log(formatId(42));    // #0042
console.log(formatId('abc')); // ABC