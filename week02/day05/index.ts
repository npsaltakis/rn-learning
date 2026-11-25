import { searchShows } from "./api.ts";
import formatShow, { formatRating } from "./format.ts";

const results = await searchShows("office");
results.forEach((r) => console.log(formatShow(r.show)));