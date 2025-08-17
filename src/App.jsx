import { useEffect, useState } from "react";

export default function App() {
  const [pokemon, setPokemon] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [offset, setOffset] = useState(0);
  const [darkMode, setDarkMode] = useState(true);

  // fetch paginated Pokémon
  useEffect(() => {
    if (search) return; // don't fetch paginated if searching
    setLoading(true);
    fetch(`https://pokeapi.co/api/v2/pokemon?limit=20&offset=${offset}`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch data");
        return res.json();
      })
      .then(async (data) => {
        const detailedData = await Promise.all(
          data.results.map(async (poke) => {
            const res = await fetch(poke.url);
            return res.json();
          })
        );
        setPokemon(detailedData);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [offset, search]);

  // fetch single Pokémon when searching
  useEffect(() => {
    if (!search) return;
    setLoading(true);
    fetch(`https://pokeapi.co/api/v2/pokemon/${search.toLowerCase()}`)
      .then((res) => {
        if (!res.ok) throw new Error("No Pokémon found");
        return res.json();
      })
      .then((data) => {
        setPokemon([data]); // wrap single result in array
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setPokemon([]);
        setLoading(false);
      });
  }, [search]);

  return (
    <div className={darkMode ? "dark" : ""}>
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 dark:text-white p-6 transition-colors duration-300">

        {/* Toggle Button */}
        <div className="flex justify-end mb-4">
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="px-4 py-2 rounded-lg bg-gray-300 dark:bg-gray-700 text-black dark:text-white transition"
          >
            {darkMode ? "☀ Light Mode" : "🌙 Dark Mode"}
          </button>
        </div>

        {/* Title */}
        <h1 className="text-4xl sm:text-5xl font-extrabold text-green-600 text-center mb-10 drop-shadow-md">
          Pokémon Explorer
        </h1>

        {/* Search bar */}
        <div className="flex justify-center mb-6">
          <input
            type="text"
            placeholder="Search Pokémon..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value.trim());
              setOffset(0);
              setError(null);
            }}
            className="p-3 rounded-xl border w-full max-w-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 dark:bg-gray-800 dark:border-gray-600 dark:text-white"
          />
        </div>

        {/* Loading & Error */}
        {loading && (
          <div className="flex justify-center my-10">
            <div className="h-10 w-10 rounded-full border-4 border-gray-300 border-t-green-500 animate-spin"></div>
          </div>
        )}
        {error && <p className="text-center text-red-500">{error}</p>}

        {/* Pokémon Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-6">
          {!loading &&
            !error &&
            pokemon.map((p) => (
              <div
                key={p.id}
                className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg hover:shadow-2xl transform hover:-translate-y-2 transition duration-300"
              >
                <img
                  src={p.sprites.front_default}
                  alt={p.name}
                  className="mx-auto mb-4 w-28 h-28 drop-shadow-md"
                />
                <h2 className="text-2xl font-bold capitalize text-center text-gray-800 dark:text-white">
                  {p.name}
                </h2>
                <p className="text-gray-600 dark:text-gray-300 text-center mt-2">
                  Abilities:{" "}
                  <span className="text-gray-800 dark:text-gray-100 font-medium">
                    {p.abilities.map((a) => a.ability.name).join(", ")}
                  </span>
                </p>
              </div>
            ))}
        </div>

        {/* Pagination (only when not searching) */}
        {!search && (
          <div className="flex justify-center gap-6 mt-6">
            <button
              onClick={() => setOffset(Math.max(0, offset - 20))}
              disabled={offset === 0}
              className="px-6 py-2 bg-gray-300 dark:bg-gray-700 text-black dark:text-white rounded-full font-medium hover:bg-gray-400 dark:hover:bg-gray-600 disabled:opacity-50 transition"
            >
              ⬅ Previous
            </button>
            <button
              onClick={() => setOffset(offset + 20)}
              className="px-6 py-2 bg-green-500 text-white rounded-full font-medium hover:bg-green-600 transition"
            >
              Next ➡
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
