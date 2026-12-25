import React from "react";

// Pure CSS/SVG visualization drawn for each project. Decorative only.
// Ported from the Astro site's ProjectDiagram component (site/src/components/ProjectDiagram.astro).

// Full starting position, rank 8 (black) down to rank 1 (white).
const chessRows = [
  ["♜", "♞", "♝", "♛", "♚", "♝", "♞", "♜"],
  Array(8).fill("♟"),
  Array(8).fill(""),
  Array(8).fill(""),
  Array(8).fill(""),
  Array(8).fill(""),
  Array(8).fill("♙"),
  ["♖", "♘", "♗", "♕", "♔", "♗", "♘", "♖"],
];
const chessCells = chessRows.flat().map((piece, i) => ({
  dark: (Math.floor(i / 8) + (i % 8)) % 2 === 1,
  piece,
}));

// A clear "8" on a 5x5 grid.
const digitPattern = [
  [0, 1, 1, 1, 0],
  [1, 0, 0, 0, 1],
  [0, 1, 1, 1, 0],
  [1, 0, 0, 0, 1],
  [0, 1, 1, 1, 0],
];

const connectRows = [
  [0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 1, 0, 0, 0],
  [0, 0, 1, 2, 0, 0, 0],
  [0, 1, 2, 1, 2, 0, 0],
  [1, 2, 1, 2, 1, 2, 0],
];

const keyboardRows = [
  Array.from({ length: 10 }, (_, i) => i === 3),
  Array.from({ length: 9 }, (_, i) => i === 5),
  Array.from({ length: 8 }, (_, i) => i === 1),
];

// Bell curve (Gaussian) histogram heights.
const histogram = [1, 2, 4, 7, 9, 7, 4, 2, 1];

export default function ProjectDiagram({ slug, name }) {
  return (
    <div className="diagram" aria-hidden="true">
      {slug === "ai-chess-engine" && (
        <div className="diagram-grid chess">
          {chessCells.map((c, i) => (
            <span key={i} className={`cell${c.dark ? " dark" : ""}`}>
              {c.piece}
            </span>
          ))}
        </div>
      )}

      {slug === "django-react-digit-recognizer" && (
        <div className="diagram-grid digit">
          {digitPattern.flat().map((v, i) => (
            <span key={i} className={`cell${v === 1 ? " on" : ""}`} />
          ))}
        </div>
      )}

      {slug === "connect-4" && (
        <div className="diagram-grid connect">
          {connectRows.flat().map((v, i) => (
            <span
              key={i}
              className={`disc${v === 1 ? " one" : v === 2 ? " two" : ""}`}
            />
          ))}
        </div>
      )}

      {slug === "react-django-ai-tictactoe" && (
        <div className="diagram-grid tictactoe">
          {["X", "O", "", "", "X", "", "O", "", ""].map((mark, i) => (
            <span key={i} className="cell">
              {mark}
            </span>
          ))}
        </div>
      )}

      {slug === "typing-bolt-hack" && (
        <div className="keyboard">
          {keyboardRows.map((row, r) => (
            <div key={r} className="keyboard-row">
              {row.map((hot, i) => (
                <span key={i} className={`key${hot ? " hot" : ""}`} />
              ))}
            </div>
          ))}
        </div>
      )}

      {slug === "lctestsuit" && (
        <div className="terminal">
          <p>
            <span className="prompt">$</span> lctest generate --problem two-sum
          </p>
          <p className="dim">creating solution.py … test_two_sum.py …</p>
          <p className="ok">✓ done</p>
        </div>
      )}

      {slug === "dip" && (
        <div className="dip-scene">
          <div className="dip-image" />
          <div className="histogram">
            {histogram.map((h, i) => (
              <span key={i} style={{ height: `${h * 10}%` }} />
            ))}
          </div>
        </div>
      )}

      {slug === "pong-godot" && (
        <div className="pong-scene">
          <span className="paddle left" />
          <span className="net" />
          <span className="paddle right" />
          <span className="ball" />
        </div>
      )}

      {slug === "ds-and-algorithms" && (
        <svg className="graph-scene" viewBox="0 0 200 120" aria-hidden="true">
          <line x1="30" y1="30" x2="100" y2="60" />
          <line x1="30" y1="30" x2="70" y2="95" />
          <line x1="100" y1="60" x2="170" y2="30" />
          <line x1="100" y1="60" x2="170" y2="90" />
          <line x1="70" y1="95" x2="170" y2="90" />
          <circle cx="30" cy="30" r="12" />
          <circle cx="100" cy="60" r="12" />
          <circle cx="170" cy="30" r="12" />
          <circle cx="70" cy="95" r="12" />
          <circle cx="170" cy="90" r="12" />
        </svg>
      )}

      {slug === "artificial-intelligence" && (
        <svg className="tree-scene" viewBox="0 0 200 120" aria-hidden="true">
          <line x1="100" y1="18" x2="50" y2="58" />
          <line x1="100" y1="18" x2="150" y2="58" />
          <line x1="50" y1="58" x2="25" y2="98" />
          <line x1="50" y1="58" x2="75" y2="98" />
          <line x1="150" y1="58" x2="125" y2="98" />
          <line x1="150" y1="58" x2="175" y2="98" />
          <circle cx="100" cy="18" r="10" />
          <circle cx="50" cy="58" r="10" />
          <circle cx="150" cy="58" r="10" />
          <circle cx="25" cy="98" r="8" />
          <circle cx="75" cy="98" r="8" />
          <circle cx="125" cy="98" r="8" />
          <circle cx="175" cy="98" r="8" />
        </svg>
      )}

      {![
        "ai-chess-engine",
        "django-react-digit-recognizer",
        "connect-4",
        "react-django-ai-tictactoe",
        "typing-bolt-hack",
        "lctestsuit",
        "dip",
        "pong-godot",
        "ds-and-algorithms",
        "artificial-intelligence",
      ].includes(slug) && (
        <span className="diagram-initials">
          {name
            .split("-")
            .map((w) => w[0])
            .join("")
            .slice(0, 3)
            .toUpperCase()}
        </span>
      )}
    </div>
  );
}
