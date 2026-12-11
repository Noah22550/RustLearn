import type { CurriculumModule, FlatLesson } from "../types";

function stripComments(src: string): string {
  return src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
}

export const CURRICULUM: CurriculumModule[] = [
  /* ==========================================================================
     MODULE 1 — Démarrage et bases (The Book, ch. 1 à 3)
     ========================================================================== */
  {
    id: "mod-1",
    number: 1,
    title: "Démarrage et bases",
    bookRange: "The Book, ch. 1 à 3",
    lessons: [
      {
        id: "1-1",
        code: "1.1",
        title: "Anatomie d'un programme Rust et Cargo",
        refs: [
          {
            source: "The Book",
            chapter: "Chapitre 1.2 — Hello, World!",
            url: "https://doc.rust-lang.org/book/ch01-02-hello-world.html"
          },
          {
            source: "The Book",
            chapter: "Chapitre 1.3 — Hello, Cargo!",
            url: "https://doc.rust-lang.org/book/ch01-03-hello-cargo.html"
          },
          {
            source: "Rust by Example",
            chapter: "§1.2 — Formatted print",
            url: "https://doc.rust-lang.org/rust-by-example/hello/print.html"
          },
          {
            source: "std",
            chapter: "Macro std::println!",
            url: "https://doc.rust-lang.org/std/macro.println.html"
          }
        ],
        contentHtml: `
          <p>Tout exécutable binaire Rust commence par une fonction nommée <code>main</code>. Elle ne reçoit aucun paramètre et marque le point d'entrée unique du programme.</p>
          <pre><code>fn main() {
    println!("Bonjour, Rust.");
}</code></pre>
          <h3>Macros et vérification statique du formatage</h3>
          <p>Le point d'exclamation dans <code>println!</code> signale l'appel d'une <strong>macro</strong> et non d'une fonction ordinaire. Contrairement à une fonction classique, <code>println!</code> vérifie la chaîne de formatage dès la compilation : un espace réservé <code>{}</code> manquant ou incompatible provoque un refus de <code>rustc</code>.</p>
          <p>En Rust idiomatique moderne, toute variable en portée s'interpole directement entre accolades :</p>
          <pre><code>let edition = 2024;
println!("Rust édition {edition}");</code></pre>
          <h3>Le rôle de Cargo</h3>
          <p>Si <code>rustc</code> compile un fichier isolé, <strong>Cargo</strong> gère l'ensemble d'un projet (<em>package</em>) à partir de son manifeste <code>Cargo.toml</code> (qui précise notamment <code>edition = "2024"</code>) et de ses sources placées dans <code>src/main.rs</code> :</p>
          <ul>
            <li><code>cargo new nom</code> : initialise la structure standard d'un projet.</li>
            <li><code>cargo check</code> : vérifie la validité du code sans générer d'exécutable.</li>
            <li><code>cargo run</code> : compile en profil <code>dev</code> (avec symboles de débogage) puis lance le binaire.</li>
            <li><code>cargo build --release</code> : produit un binaire optimisé dans <code>target/release/</code>.</li>
          </ul>
          <blockquote>
            <strong>Convention officielle (<code>rustfmt</code>) :</strong> l'indentation standard est de quatre espaces et chaque instruction se termine par un point-virgule.
          </blockquote>
        `,
        exercisePromptHtml: `
          <p>Le programme ci-contre est déjà compilable. Cliquez d'abord sur <strong>Compiler et exécuter</strong> (ou appuyez sur <code>Ctrl+Entrée</code>) pour lire la sortie réelle de <code>cargo</code> dans <code>stderr</code> et celle du binaire dans <code>stdout</code>.</p>
          <p>Complétez ensuite la fonction <code>main</code> :</p>
        `,
        goalsHtml: [
          "Déclarez une variable <code>outil</code> liée à la chaîne <code>\"Cargo\"</code>.",
          "Déclarez une variable <code>edition</code> liée à l'entier <code>2024</code>.",
          "Affichez sur une nouvelle ligne ces deux valeurs à l'aide de <code>println!</code> et de l'interpolation directe entre accolades."
        ],
        starterCode: `fn main() {
    println!("Bienvenue dans Rust.");

    // À compléter : déclarez \`outil\` ("Cargo") et \`edition\` (2024),
    // puis affichez-les sur la sortie standard avec println!.
}
`,
        hintsHtml: [
          "Une variable se déclare avec le mot-clé <code>let</code> suivi du nom, de <code>=</code>, de la valeur et d'un point-virgule final.",
          "Conservez bien le <code>!</code> sur <code>println!</code> : sans lui, <code>rustc</code> recherche une fonction et émet l'erreur <code>E0423</code>.",
          "L'interpolation directe s'écrit par exemple <code>println!(\"Outil : {outil}, édition {edition}\");</code>."
        ],
        validate(code, result) {
          if (!result.success) {
            return { passed: false, message: "Le code ne compile pas encore. Consultez le diagnostic rustc dans stderr." };
          }
          const clean = stripComments(code);
          if (!/\blet\s+outil\b/.test(clean) || !/\blet\s+edition\b/.test(clean)) {
            return {
              passed: false,
              message: "Compilation réussie. Il reste à déclarer les deux liaisons `let outil` et `let edition` dans `main`."
            };
          }
          if (!/Cargo/i.test(result.stdout) || !/2024/.test(result.stdout)) {
            return {
              passed: false,
              message: "Affichez les valeurs de `outil` (Cargo) et `edition` (2024) via `println!`."
            };
          }
          return {
            passed: true,
            message: "Leçon 1.1 validée. Votre premier binaire Rust Édition 2024 s'est compilé et exécuté proprement."
          };
        }
      },

      {
        id: "1-2",
        code: "1.2",
        title: "Variables, immutabilité et shadowing",
        refs: [
          {
            source: "The Book",
            chapter: "Chapitre 3.1 — Variables and Mutability",
            url: "https://doc.rust-lang.org/book/ch03-01-variables-and-mutability.html"
          },
          {
            source: "Rust by Example",
            chapter: "§4.1 & §4.2 — Mutability / Scope and Shadowing",
            url: "https://doc.rust-lang.org/rust-by-example/variable_bindings/mut.html"
          },
          {
            source: "Rustlings",
            chapter: "01_variables (variables1 à variables6)",
            url: "https://github.com/rust-lang/rustlings/tree/main/exercises/01_variables"
          }
        ],
        contentHtml: `
          <p>En Rust, les liaisons créées par <code>let</code> sont <strong>immuables par défaut</strong>. Tant que vous n'ajoutez pas explicitement <code>mut</code>, le compilateur garantit qu'aucune instruction ne réaffectera cette variable.</p>
          <pre><code>let limite = 3;
// limite = 4; // Erreur E0384 : cannot assign twice to immutable variable

let mut compteur = 0;
compteur += 1;</code></pre>
          <h3>Constantes (<code>const</code>)</h3>
          <p>Une constante (<code>const SEUIL_MAX: u32 = 100;</code>) ne peut jamais recevoir <code>mut</code>, s'écrit en <code>SCREAMING_SNAKE_CASE</code>, exige toujours une <strong>annotation de type</strong> et doit être calculable à la compilation.</p>
          <h3>Le shadowing (masquage)</h3>
          <p>Il est possible de redéclarer une variable du même nom avec un nouveau <code>let</code>. La seconde liaison masque la première :</p>
          <pre><code>let espaces = "   ";          // Type : &str
let espaces = espaces.len();  // Type : usize (nouvelle liaison)</code></pre>
          <blockquote>
            <strong>Différence avec <code>mut</code> :</strong> <code>let mut</code> autorise la modification sur place mais interdit de changer le type de la variable. Le shadowing crée une nouvelle liaison immuable, ce qui autorise un changement de type lors d'une transformation de donnée.
          </blockquote>
        `,
        exercisePromptHtml: `
          <p>Lancez d'abord la compilation pour lire les diagnostics produits par <code>rustc</code>, puis corrigez les trois problèmes identifiés :</p>
        `,
        goalsHtml: [
          "Ajoutez le type explicite <code>u32</code> à la constante <code>FACTEUR_BONUS</code>.",
          "Rendez <code>score</code> mutable afin de lui additionner <code>FACTEUR_BONUS</code>.",
          "Remplacez la réaffectation invalide de <code>saisie</code> par du <strong>shadowing</strong> (sans <code>mut</code>) pour convertir <code>&str</code> en sa longueur <code>usize</code>."
        ],
        starterCode: `const FACTEUR_BONUS = 10;

fn main() {
    let score = 50;
    println!("Score initial : {score}");
    score += FACTEUR_BONUS;

    let mut saisie = "rustacean";
    // On souhaite remplacer \`saisie\` par sa longueur en octets (usize)
    saisie = saisie.len();

    println!("Score final : {score}, taille : {saisie}");
}
`,
        hintsHtml: [
          "Pour la constante, <code>rustc</code> n'infère pas son type : précisez <code>: u32</code> après <code>FACTEUR_BONUS</code>.",
          "Le code d'erreur <code>E0384</code> signale une écriture sur une variable immuable : ajoutez <code>mut</code> devant <code>score</code>.",
          "L'erreur <code>E0308 (expected &str, found usize)</code> vient du fait que <code>let mut</code> fige le type. Retirez <code>mut</code> et réintroduisez <code>let</code> devant <code>saisie = saisie.len();</code>."
        ],
        validate(code, result) {
          if (!result.success) {
            return { passed: false, message: "Corrigez les diagnostics rustc restants dans stderr." };
          }
          const clean = stripComments(code);
          if (!/const\s+FACTEUR_BONUS\s*:\s*u32\s*=\s*10/.test(clean)) {
            return { passed: false, message: "Conservez `const FACTEUR_BONUS: u32 = 10;` avec son annotation de type." };
          }
          if (!/let\s+mut\s+score\b/.test(clean)) {
            return { passed: false, message: "Déclarez `score` avec `let mut`." };
          }
          if ((clean.match(/\blet\s+saisie\b/g) || []).length < 2) {
            return { passed: false, message: "Utilisez le shadowing (`let saisie = ...;` deux fois, sans `mut`) pour changer le type." };
          }
          if (!/Score final : 60, taille : 9/.test(result.stdout)) {
            return { passed: false, message: "Sortie attendue : `Score final : 60, taille : 9`." };
          }
          return {
            passed: true,
            message: "Leçon 1.2 validée. Vous distinguez clairement `const`, `let mut` et shadowing."
          };
        }
      },

      {
        id: "1-3",
        code: "1.3",
        title: "Types scalaires et composés",
        refs: [
          {
            source: "The Book",
            chapter: "Chapitre 3.2 — Data Types",
            url: "https://doc.rust-lang.org/book/ch03-02-data-types.html"
          },
          {
            source: "Rust by Example",
            chapter: "§2, §2.2 & §2.3 — Primitives, Tuples, Arrays",
            url: "https://doc.rust-lang.org/rust-by-example/primitives.html"
          },
          {
            source: "Rustlings",
            chapter: "04_primitive_types",
            url: "https://github.com/rust-lang/rustlings/tree/main/exercises/04_primitive_types"
          }
        ],
        contentHtml: `
          <p>Rust est statiquement typé : le type de chaque valeur doit être connu à la compilation. L'inférence suffit presque toujours, mais une annotation devient indispensable dès que plusieurs conversions sont possibles (comme avec <code>.parse()</code>).</p>
          <h3>Types scalaires</h3>
          <ul>
            <li><strong>Entiers :</strong> signés <code>i8</code> à <code>i128</code> (<code>i32</code> par défaut), non signés <code>u8</code> à <code>u128</code>, et les tailles d'architecture <code>isize</code> / <code>usize</code> (indexation).</li>
            <li><strong>Flottants :</strong> <code>f64</code> (par défaut) et <code>f32</code>.</li>
            <li><strong>Booléen :</strong> <code>bool</code> (<code>true</code> ou <code>false</code>).</li>
            <li><strong>Caractère :</strong> <code>char</code> entre guillemets simples, codé sur 4 octets (valeur scalaire Unicode complète).</li>
          </ul>
          <h3>Types composés sur la pile</h3>
          <ul>
            <li><strong>Tuple <code>(T1, T2, ...)</code> :</strong> taille fixe, types potentiellement différents. Déstructuration par <code>let (a, b) = tup;</code> ou accès par position <code>tup.0</code>.</li>
            <li><strong>Tableau <code>[T; N]</code> :</strong> taille fixe, tous les éléments du même type <code>T</code>. La syntaxe <code>[val; N]</code> répète une valeur initiale <code>N</code> fois. Tout accès hors bornes est intercepté à l'exécution.</li>
          </ul>
        `,
        exercisePromptHtml: `
          <p>Corrigez l'erreur d'inférence signalée par <code>rustc</code> puis complétez la manipulation du tuple et du tableau :</p>
        `,
        goalsHtml: [
          "Annotez explicitement le type <code>u32</code> sur <code>altitude</code> pour lever l'erreur <code>E0282</code>.",
          "Déstructurez le tuple <code>mesure</code> dans trois variables <code>(latitude, longitude, actif)</code>.",
          "Initialisez un tableau mutable <code>echantillons</code> de 4 entiers <code>i32</code> tous égaux à <code>25</code> via la syntaxe <code>[25; 4]</code>, puis assignez <code>30</code> à l'index <code>3</code>."
        ],
        starterCode: `fn main() {
    // Erreur E0282 : rustc ne peut pas deviner le type numérique cible de parse()
    let altitude = "1450".parse().expect("Entier attendu");

    let mesure: (f64, f64, bool) = (45.8326, 6.8652, true);
    // À compléter : déstructurez \`mesure\` dans (latitude, longitude, actif)
    let latitude = 0.0;
    let longitude = 0.0;
    let actif = false;

    // À compléter : tableau mutable [i32; 4] initialisé avec la syntaxe [25; 4],
    // puis modifiez l'élément d'index 3 en 30.
    let echantillons = [0, 0, 0, 0];

    println!("Alt: {altitude}m | Pos: ({latitude}, {longitude}) | Actif: {actif}");
    println!("Premier: {}, Dernier: {}", echantillons[0], echantillons[3]);
}
`,
        hintsHtml: [
          "Ajoutez l'annotation de type directement sur la liaison : <code>let altitude: u32 = ...</code>.",
          "La déstructuration d'un tuple s'écrit en une seule instruction : <code>let (latitude, longitude, actif) = mesure;</code>.",
          "Pour initialiser 4 fois la valeur 25 de manière modifiable : <code>let mut echantillons: [i32; 4] = [25; 4];</code> puis <code>echantillons[3] = 30;</code>."
        ],
        validate(code, result) {
          if (!result.success) {
            return { passed: false, message: "Résolvez les erreurs de typage signalées par rustc." };
          }
          const clean = stripComments(code);
          if (!/let\s+\(\s*latitude\s*,\s*longitude\s*,\s*actif\s*\)\s*=\s*mesure/.test(clean)) {
            return { passed: false, message: "Déstructurez `mesure` avec `let (latitude, longitude, actif) = mesure;`." };
          }
          if (!/\[\s*25\s*;\s*4\s*\]/.test(clean)) {
            return { passed: false, message: "Utilisez la syntaxe officielle de répétition `[25; 4]`." };
          }
          if (
            !/Alt: 1450m \| Pos: \(45\.8326, 6\.8652\) \| Actif: true/.test(result.stdout) ||
            !/Premier: 25, Dernier: 30/.test(result.stdout)
          ) {
            return { passed: false, message: "Vérifiez les valeurs affichées (Alt 1450m, Premier: 25, Dernier: 30)." };
          }
          return {
            passed: true,
            message: "Leçon 1.3 validée. Annotations de types, tuples et tableaux `[T; N]` acquis."
          };
        }
      },

      {
        id: "1-4",
        code: "1.4",
        title: "Fonctions, instructions et expressions",
        refs: [
          {
            source: "The Book",
            chapter: "Chapitre 3.3 — Functions",
            url: "https://doc.rust-lang.org/book/ch03-03-how-functions-work.html"
          },
          {
            source: "The Book",
            chapter: "Chapitre 3.4 — Comments",
            url: "https://doc.rust-lang.org/book/ch03-04-comments.html"
          },
          {
            source: "Rustlings",
            chapter: "02_functions (functions1 à functions5)",
            url: "https://github.com/rust-lang/rustlings/tree/main/exercises/02_functions"
          }
        ],
        contentHtml: `
          <p>Les fonctions suivent la convention <code>snake_case</code>. Chaque paramètre ainsi que le type de retour (après <code>-></code>) doivent être explicitement typés dans la signature.</p>
          <h3>Instructions (<em>statements</em>) vs Expressions</h3>
          <p>La syntaxe de Rust repose sur les expressions :</p>
          <ul>
            <li>Une <strong>instruction</strong> exécute une action sans évaluer de valeur (ex. <code>let y = 6;</code>).</li>
            <li>Une <strong>expression</strong> s'évalue en une valeur : calcul, appel de fonction ou bloc <code>{ ... }</code>.</li>
          </ul>
          <pre><code>fn carre(n: i32) -> i32 {
    n * n
}</code></pre>
          <blockquote>
            <strong>Règle du point-virgule :</strong> ajouter un <code>;</code> à la fin d'une expression la transforme en instruction évaluée au type unité <code>()</code>. C'est la cause la plus fréquente de l'erreur <code>E0308: expected f64, found ()</code>.
          </blockquote>
        `,
        exercisePromptHtml: `
          <p>Compilez le code pour observer la suggestion directe de <code>rustc</code> sur le point-virgule final, puis complétez les deux fonctions sans employer le mot-clé <code>return</code> :</p>
        `,
        goalsHtml: [
          "Corrigez <code>celsius_vers_kelvin(c: f64) -> f64</code> afin qu'elle retourne <code>c + 273.15</code> sous forme d'expression finale.",
          "Implémentez <code>aire_anneau(r_ext: f64, r_int: f64) -> f64</code> qui évalue <code>3.14159 * (r_ext * r_ext - r_int * r_int)</code> sans <code>return</code>."
        ],
        starterCode: `fn celsius_vers_kelvin(c: f64) -> f64 {
    c + 273.15;
}

fn aire_anneau(r_ext: f64, r_int: f64) -> f64 {
    // À compléter : retournez 3.14159 * (r_ext * r_ext - r_int * r_int)
    // sous forme d'expression finale (sans \`return\` ni point-virgule final).
    0.0;
}

fn main() {
    let k = celsius_vers_kelvin(25.0);
    let aire = aire_anneau(5.0, 3.0);
    println!("Température : {k:.2} K");
    println!("Aire de l'anneau : {aire:.2}");
}
`,
        hintsHtml: [
          "Lisez la ligne <code>help: remove this semicolon to return this value</code> affichée par <code>rustc</code> dans <code>stderr</code>.",
          "En Rust idiomatique, la dernière ligne d'une fonction sans point-virgule constitue sa valeur de retour ; <code>return</code> est réservé aux sorties anticipées.",
          "Dans <code>aire_anneau</code>, écrivez l'expression <code>3.14159 * (r_ext * r_ext - r_int * r_int)</code> sans point-virgule final."
        ],
        validate(code, result) {
          if (!result.success) {
            return { passed: false, message: "Corrigez les erreurs `E0308` liées aux points-virgules en fin de bloc." };
          }
          const clean = stripComments(code);
          if (/\breturn\b/.test(clean)) {
            return { passed: false, message: "Écrivez les retours par expression finale sans employer le mot-clé `return`." };
          }
          if (!/Température : 298\.15 K/.test(result.stdout) || !/Aire de l'anneau : 50\.27/.test(result.stdout)) {
            return { passed: false, message: "Sortie attendue : `298.15 K` et `50.27`." };
          }
          return {
            passed: true,
            message: "Module 1 terminé. Les fondations du langage et le modèle d'expressions sont en place."
          };
        }
      }
    ]
  },

  /* ==========================================================================
     MODULE 2 — Contrôle de flux (The Book, ch. 3.5 & intro ch. 6.2)
     ========================================================================== */
  {
    id: "mod-2",
    number: 2,
    title: "Contrôle de flux",
    bookRange: "The Book, ch. 3.5 & 6.2",
    lessons: [
      {
        id: "2-1",
        code: "2.1",
        title: "Expressions if / else",
        refs: [
          {
            source: "The Book",
            chapter: "Chapitre 3.5 — Control Flow (if Expressions)",
            url: "https://doc.rust-lang.org/book/ch03-05-control-flow.html"
          },
          {
            source: "Rust by Example",
            chapter: "§8.1 — if/else",
            url: "https://doc.rust-lang.org/rust-by-example/flow_control/if_else.html"
          },
          {
            source: "Rustlings",
            chapter: "03_if (if1 à if3)",
            url: "https://github.com/rust-lang/rustlings/tree/main/exercises/03_if"
          }
        ],
        contentHtml: `
          <p>En Rust, une condition <code>if</code> s'écrit sans parenthèses autour du test et respecte deux exigences absolues :</p>
          <ol>
            <li><strong>Condition strictement booléenne :</strong> aucune conversion implicite d'un entier vers un <code>bool</code> n'existe. Il faut écrire <code>if n != 0</code> plutôt que <code>if n</code>.</li>
            <li><strong><code>if</code> est une expression :</strong> son résultat peut être lié directement avec <code>let</code>, à condition que toutes les branches évaluent exactement le <em>même type</em>.</li>
          </ol>
          <pre><code>let etat = if charge >= 80 { "élevée" } else { "normale" };</code></pre>
        `,
        exercisePromptHtml: `
          <p>Compilez le code pour lire les deux erreurs <code>E0308</code> puis corrigez les conditions et complétez <code>tarif_billet</code> :</p>
        `,
        goalsHtml: [
          "Transformez <code>if erreurs_actives</code> en comparaison booléenne explicite (<code>erreurs_actives > 0</code>).",
          "Faites retourner un <code>&str</code> cohérent dans les deux branches de <code>let priorite = if ...</code> (<code>\"critique\"</code> ou <code>\"standard\"</code>).",
          "Implémentez <code>tarif_billet(age: u32) -> u32</code> par une expression <code>if / else if / else</code> : moins de 12 ans vaut <code>5</code>, 65 ans ou plus vaut <code>8</code>, sinon <code>12</code>."
        ],
        starterCode: `fn tarif_billet(age: u32) -> u32 {
    // À compléter : 5 (< 12), 8 (>= 65), sinon 12
    0
}

fn main() {
    let erreurs_actives = 2;

    if erreurs_actives {
        println!("Attention : {erreurs_actives} erreurs détectées");
    }

    let priorite = if erreurs_actives >= 2 {
        "critique"
    } else {
        0
    };

    println!("Priorité : {priorite}");
    println!("Tarifs : {}, {}, {}", tarif_billet(8), tarif_billet(30), tarif_billet(70));
}
`,
        hintsHtml: [
          "Un entier <code>i32</code> ne peut pas servir de condition : remplacez <code>if erreurs_actives</code> par <code>if erreurs_actives > 0</code>.",
          "Dans <code>let priorite = if ...</code>, les deux branches doivent avoir le même type <code>&str</code> : remplacez <code>0</code> par <code>\"standard\"</code>.",
          "Dans <code>tarif_billet</code>, le bloc <code>if age < 12 { 5 } else if age >= 65 { 8 } else { 12 }</code> est l'expression de retour directe."
        ],
        validate(_code, result) {
          if (!result.success) {
            return { passed: false, message: "Corrigez les erreurs de type signalées par rustc." };
          }
          if (!/Priorité : critique/.test(result.stdout) || !/Tarifs : 5, 12, 8/.test(result.stdout)) {
            return { passed: false, message: "Sortie attendue : `Priorité : critique` et `Tarifs : 5, 12, 8`." };
          }
          return {
            passed: true,
            message: "Leçon 2.1 validée. Vos expressions conditionnelles sont strictement typées."
          };
        }
      },

      {
        id: "2-2",
        code: "2.2",
        title: "Boucles loop, while et for",
        refs: [
          {
            source: "The Book",
            chapter: "Chapitre 3.5 — Repetition with Loops",
            url: "https://doc.rust-lang.org/book/ch03-05-control-flow.html#repetition-with-loops"
          },
          {
            source: "Rust by Example",
            chapter: "§8.2, §8.3 & §8.4 — loop, while, for and range",
            url: "https://doc.rust-lang.org/rust-by-example/flow_control/loop.html"
          }
        ],
        contentHtml: `
          <p>Rust propose trois boucles complémentaires :</p>
          <ul>
            <li><code>loop</code> : boucle inconditionnelle pouvant retourner une valeur via <code>break valeur;</code> (et cibler une boucle externe grâce à une étiquette <code>'externe: loop</code>).</li>
            <li><code>while condition</code> : répète tant que la condition booléenne reste vraie.</li>
            <li><code>for element in iterateur</code> : boucle privilégiée en Rust. Elle élimine les erreurs d'index hors bornes et fonctionne directement sur des intervalles (<code>1..5</code> exclusif, <code>1..=5</code> inclusif).</li>
          </ul>
          <pre><code>for n in (1..=3).rev() {
    println!("{n}");
}</code></pre>
        `,
        exercisePromptHtml: `
          <p>Implémentez les deux fonctions ci-contre en utilisant respectivement <code>loop</code> (avec <code>break valeur</code>) et <code>for</code> sur un intervalle inclusif :</p>
        `,
        goalsHtml: [
          "Dans <code>premiere_puissance_au_moins(seuil: u32) -> u32</code>, utilisez une expression <code>loop</code> qui double <code>val</code> et retourne <code>val</code> via <code>break val;</code> dès que <code>val >= seuil</code>.",
          "Dans <code>somme_carres(n: u32) -> u32</code>, parcourez <code>1..=n</code> avec une boucle <code>for</code> pour sommer <code>k * k</code>."
        ],
        starterCode: `fn premiere_puissance_au_moins(seuil: u32) -> u32 {
    let mut val = 1;
    // À compléter : expression \`loop\` sortant avec \`break val;\` dès que val >= seuil
    val
}

fn somme_carres(n: u32) -> u32 {
    let mut total = 0;
    // À compléter : boucle \`for\` sur l'intervalle inclusif 1..=n
    total
}

fn main() {
    let p = premiere_puissance_au_moins(100);
    let s = somme_carres(4);
    println!("Puissance >= 100 : {p}");
    println!("Somme des carrés (1..=4) : {s}");
}
`,
        hintsHtml: [
          "Une boucle <code>loop { if val >= seuil { break val; } val *= 2; }</code> placée en dernière expression de la fonction retourne directement <code>val</code>.",
          "Pour inclure la borne <code>n</code>, écrivez <code>for k in 1..=n</code> (<code>1..n</code> exclut <code>n</code>).",
          "Accumulez avec <code>total += k * k;</code> puis retournez <code>total</code>."
        ],
        validate(code, result) {
          if (!result.success) {
            return { passed: false, message: "Corrigez les erreurs de compilation." };
          }
          const clean = stripComments(code);
          if (!/\bloop\b/.test(clean) || !/\bbreak\s+\w+/.test(clean)) {
            return { passed: false, message: "Utilisez une expression `loop` avec `break val`." };
          }
          if (!/\bfor\b/.test(clean) || !/1\s*\.\.=\s*n/.test(clean)) {
            return { passed: false, message: "Utilisez une boucle `for` sur l'intervalle inclusif `1..=n`." };
          }
          if (!/Puissance >= 100 : 128/.test(result.stdout) || !/Somme des carrés \(1\.\.=4\) : 30/.test(result.stdout)) {
            return { passed: false, message: "Résultats attendus : `128` et `30`." };
          }
          return {
            passed: true,
            message: "Leçon 2.2 validée. Retour depuis `loop` et itération `for` maîtrisés."
          };
        }
      },

      {
        id: "2-3",
        code: "2.3",
        title: "Introduction au match et exhaustivité",
        refs: [
          {
            source: "The Book",
            chapter: "Chapitre 6.2 — The match Control Flow Construct",
            url: "https://doc.rust-lang.org/book/ch06-02-match.html"
          },
          {
            source: "Rust by Example",
            chapter: "§8.5 — match",
            url: "https://doc.rust-lang.org/rust-by-example/flow_control/match.html"
          }
        ],
        contentHtml: `
          <p>L'expression <code>match</code> confronte une valeur à une liste ordonnée de motifs et évalue le premier bras correspondant :</p>
          <pre><code>let categorie = match statut {
    200 | 204 => "Succès",
    400..=499 => "Erreur client",
    _ => "Autre",
};</code></pre>
          <blockquote>
            <strong>Exhaustivité vérifiée :</strong> <code>rustc</code> exige que toutes les valeurs possibles du type soient couvertes. Si un cas manque, la compilation échoue avec <code>E0004: non-exhaustive patterns</code>.
          </blockquote>
        `,
        exercisePromptHtml: `
          <p>Observez d'abord l'erreur <code>E0004</code> produite par <code>rustc</code> sur le type <code>u16</code>, puis complétez <code>decrire_port</code> :</p>
        `,
        goalsHtml: [
          "Regroupez les ports <code>80</code> et <code>443</code> en un seul bras (<code>80 | 443</code>) retournant <code>\"Web HTTP/HTTPS\"</code>.",
          "Conservez le bras <code>22 => \"Administration SSH\"</code>.",
          "Ajoutez le bras d'intervalle <code>1..=1023 => \"Port système réservé\"</code>.",
          "Terminez par le motif joker <code>_ => \"Port applicatif ou invalide\"</code>."
        ],
        starterCode: `fn decrire_port(port: u16) -> &'static str {
    match port {
        80 => "Web HTTP/HTTPS",
        22 => "Administration SSH",
        // À compléter : unifiez 80 | 443, ajoutez 1..=1023 et rendez le match exhaustif
    }
}

fn main() {
    for p in [22, 443, 53, 8080] {
        println!("Port {p} -> {}", decrire_port(p));
    }
}
`,
        hintsHtml: [
          "Placez toujours les motifs précis (<code>80 | 443</code> et <code>22</code>) avant la plage large <code>1..=1023</code>.",
          "Les plages dans un motif <code>match</code> s'écrivent avec la borne inclusive <code>..=</code>.",
          "Le motif <code>_</code> capture toutes les valeurs restantes (<code>0</code> et <code>1024..=u16::MAX</code>)."
        ],
        validate(code, result) {
          if (!result.success) {
            return { passed: false, message: "Le `match` n'est pas encore exhaustif ou contient une erreur." };
          }
          const clean = stripComments(code);
          if (!/80\s*\|\s*443|443\s*\|\s*80/.test(clean) || !/1\s*\.\.=\s*1023/.test(clean)) {
            return { passed: false, message: "Combinez `80 | 443` et incluez la plage `1..=1023`." };
          }
          if (
            !/Port 22 -> Administration SSH/.test(result.stdout) ||
            !/Port 443 -> Web HTTP\/HTTPS/.test(result.stdout) ||
            !/Port 53 -> Port système réservé/.test(result.stdout) ||
            !/Port 8080 -> Port applicatif ou invalide/.test(result.stdout)
          ) {
            return { passed: false, message: "Vérifiez l'ordre des bras et les libellés retournés." };
          }
          return {
            passed: true,
            message: "Module 2 terminé. Contrôle de flux et exhaustivité de `match` acquis."
          };
        }
      }
    ]
  },

  /* ==========================================================================
     MODULE 3 — Ownership et Borrowing (The Book, ch. 4)
     ========================================================================== */
  {
    id: "mod-3",
    number: 3,
    title: "Ownership et Borrowing",
    bookRange: "The Book, ch. 4",
    lessons: [
      {
        id: "3-1",
        code: "3.1",
        title: "Règles d'ownership, Move et Copy",
        refs: [
          {
            source: "The Book",
            chapter: "Chapitre 4.1 — What is Ownership?",
            url: "https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html"
          },
          {
            source: "Rust by Example",
            chapter: "§15.1 & §15.2 — RAII / Ownership and moves",
            url: "https://doc.rust-lang.org/rust-by-example/scope/move.html"
          },
          {
            source: "Rustlings",
            chapter: "06_move_semantics",
            url: "https://github.com/rust-lang/rustlings/tree/main/exercises/06_move_semantics"
          }
        ],
        contentHtml: `
          <p>Le modèle d'<strong>ownership</strong> garantit la sûreté mémoire dès la compilation, sans ramasse-miettes ni désallocation manuelle.</p>
          <blockquote>
            <strong>Les trois règles d'ownership (The Book, ch. 4.1) :</strong><br />
            1. Chaque valeur possède une variable propriétaire.<br />
            2. Il n'existe qu'un seul propriétaire à la fois.<br />
            3. Lorsque le propriétaire sort de la portée, la valeur est libérée automatiquement (<code>drop</code>).
          </blockquote>
          <h3>Move vs Copy</h3>
          <p>Les types scalaires sur la pile (<code>i32</code>, <code>u32</code>, <code>bool</code>) implémentent <code>Copy</code> : ils sont dupliqués à l'affectation. En revanche, un <code>String</code> possède un tampon sur le tas : l'affecter ou le passer par valeur à une fonction <strong>transfère la propriété</strong> (<em>move</em>) et invalide la variable d'origine (erreur <code>E0382</code>).</p>
          <pre><code>let s1 = String::from("rust");
let s2 = s1; // s1 n'est plus valide après ce déplacement</code></pre>
        `,
        exercisePromptHtml: `
          <p>Compilez pour analyser l'erreur <code>E0382: borrow of moved value</code>, puis corrigez le cycle de propriété :</p>
        `,
        goalsHtml: [
          "Modifiez <code>enrichir_banniere(mut texte: String) -> String</code> pour ajouter <code>\" [OK]\"</code> avec <code>push_str</code> et restituer la propriété du <code>String</code> à l'appelant.",
          "Récupérez cette propriété dans <code>main</code> par shadowing (<code>let banniere = enrichir_banniere(banniere);</code>).",
          "Créez une copie indépendante sur le tas dans <code>archive</code> via <code>banniere.clone()</code> afin que les deux variables restent valides."
        ],
        starterCode: `fn afficher_version(v: u32) {
    println!("Protocole : v{v}");
}

fn enrichir_banniere(texte: String) {
    println!("Traitement de : {texte}");
    // \`texte\` est libéré ici à la fin de la portée
}

fn main() {
    let version: u32 = 4;
    afficher_version(version);
    println!("Toujours valide car u32 est Copy : {version}");

    let banniere = String::from("Noeud Rust");
    enrichir_banniere(banniere);

    // Erreur E0382 : \`banniere\` a été déplacée dans enrichir_banniere
    let archive = banniere;
    println!("Active : {banniere} | Archive : {archive}");
}
`,
        hintsHtml: [
          "Ajoutez <code>mut</code> sur le paramètre et <code>-> String</code> en retour : <code>fn enrichir_banniere(mut texte: String) -> String</code>, appelez <code>texte.push_str(\" [OK]\");</code> et retournez <code>texte</code>.",
          "Dans <code>main</code>, écrivez <code>let banniere = enrichir_banniere(banniere);</code>.",
          "Écrivez <code>let archive = banniere.clone();</code> pour dupliquer explicitement la mémoire sur le tas au lieu de déplacer <code>banniere</code>."
        ],
        validate(code, result) {
          if (!result.success) {
            return { passed: false, message: "Résolvez les diagnostics d'ownership `E0382`." };
          }
          const clean = stripComments(code);
          if (!/\.clone\(\)/.test(clean)) {
            return { passed: false, message: "Utilisez `.clone()` pour créer la copie indépendante `archive`." };
          }
          if (!/Active : Noeud Rust \[OK\] \| Archive : Noeud Rust \[OK\]/.test(result.stdout)) {
            return { passed: false, message: "Sortie attendue : `Active : Noeud Rust [OK] | Archive : Noeud Rust [OK]`." };
          }
          return {
            passed: true,
            message: "Leçon 3.1 validée. Move, Copy et clonage explicite compris."
          };
        }
      },

      {
        id: "3-2",
        code: "3.2",
        title: "Références et Borrowing (&T et &mut T)",
        refs: [
          {
            source: "The Book",
            chapter: "Chapitre 4.2 — References and Borrowing",
            url: "https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html"
          },
          {
            source: "Rust by Example",
            chapter: "§15.3 — Borrowing",
            url: "https://doc.rust-lang.org/rust-by-example/scope/borrow.html"
          }
        ],
        contentHtml: `
          <p>Pour lire ou modifier une valeur sans en transférer la propriété, on l'<strong>emprunte</strong> (<em>borrow</em>) à l'aide d'une référence : <code>&T</code> (immuable) ou <code>&mut T</code> (mutable).</p>
          <blockquote>
            <strong>Invariant du Borrow Checker (The Book, ch. 4.2) :</strong><br />
            Pour une même donnée, vous pouvez détenir soit plusieurs références immuables <code>&T</code>, soit une seule référence mutable <code>&mut T</code> — jamais les deux simultanément. La durée d'un emprunt s'achève à sa dernière utilisation effective.
          </blockquote>
        `,
        exercisePromptHtml: `
          <p>Compilez le code pour observer l'erreur <code>E0502</code> du borrow checker, puis éliminez le conflit d'emprunts sans recourir à <code>.clone()</code> :</p>
        `,
        goalsHtml: [
          "Changez <code>compter_octets</code> pour emprunter <code>&String</code> (ou <code>&str</code>) au lieu de prendre possession du <code>String</code>.",
          "Complétez <code>ajouter_entree(cible: &mut String, message: &str)</code> avec <code>cible.push_str(message);</code>.",
          "Dans <code>main</code>, utilisez <code>apercu</code> avant l'emprunt mutable <code>&mut journal</code> afin que leurs portées ne se chevauchent plus."
        ],
        starterCode: `fn compter_octets(texte: String) -> usize {
    texte.len()
}

fn ajouter_entree(cible: &mut String, message: &str) {
    // À compléter : ajoutez \`message\` à la fin de \`cible\`
}

fn main() {
    let mut journal = String::from("[INIT]");

    let apercu = &journal;
    ajouter_entree(&mut journal, " -> [PRET]");
    println!("Aperçu avant modif : {apercu}");

    let taille = compter_octets(journal);
    println!("Journal final ({taille} octets) : {journal}");
}
`,
        hintsHtml: [
          "Modifiez la signature en <code>fn compter_octets(texte: &String) -> usize</code> et passez <code>&journal</code> lors de l'appel.",
          "L'erreur <code>E0502</code> signale que <code>apercu</code> (emprunt immuable) est encore utilisé après <code>&mut journal</code> : déplacez <code>println!(\"Aperçu avant modif : {apercu}\");</code> juste avant l'appel à <code>ajouter_entree</code>.",
          "Dans <code>ajouter_entree</code>, appelez <code>cible.push_str(message);</code>."
        ],
        validate(code, result) {
          if (!result.success) {
            return { passed: false, message: "Il reste un conflit d'emprunt signalé par le borrow checker." };
          }
          const clean = stripComments(code);
          if (/\.clone\(\)/.test(clean)) {
            return { passed: false, message: "Résolvez cet exercice par emprunts (`&` / `&mut`), sans `.clone()`." };
          }
          if (
            !/Aperçu avant modif : \[INIT\]/.test(result.stdout) ||
            !/Journal final \(16 octets\) : \[INIT\] -> \[PRET\]/.test(result.stdout)
          ) {
            return { passed: false, message: "Vérifiez la sortie attendue (16 octets : `[INIT] -> [PRET]`)." };
          }
          return {
            passed: true,
            message: "Leçon 3.2 validée. Le conflit d'emprunt `E0502` est résolu proprement."
          };
        }
      },

      {
        id: "3-3",
        code: "3.3",
        title: "Le type Slice (&str et &[T])",
        refs: [
          {
            source: "The Book",
            chapter: "Chapitre 4.3 — The Slice Type",
            url: "https://doc.rust-lang.org/book/ch04-03-slices.html"
          },
          {
            source: "std",
            chapter: "Primitives str et slice",
            url: "https://doc.rust-lang.org/std/primitive.str.html"
          }
        ],
        contentHtml: `
          <p>Une <strong>slice</strong> référence une portion contiguë d'une chaîne (<code>&str</code>) ou d'un tableau/vecteur (<code>&[T]</code>) sans prendre possession des données.</p>
          <blockquote>
            <strong>Signature idiomatique (The Book, ch. 4.3) :</strong> écrivez toujours <code>fn premier_mot(s: &str) -> &str</code> plutôt que <code>&String</code>. Grâce à la <em>deref coercion</em>, la fonction accepte indifféremment une référence <code>&String</code>, une tranche <code>&s[..]</code> ou un littéral <code>"texte"</code>.
          </blockquote>
        `,
        exercisePromptHtml: `
          <p>Implémentez l'extraction du premier mot du Chapitre 4.3 de <em>The Book</em> ainsi qu'une somme sur une tranche <code>&[i32]</code> :</p>
        `,
        goalsHtml: [
          "Dans <code>premier_mot(s: &str) -> &str</code>, retournez <code>&s[..i]</code> dès que <code>octet == b' '</code>, ou <code>s</code> en l'absence d'espace.",
          "Dans <code>somme_tranche(valeurs: &[i32]) -> i32</code>, additionnez tous les éléments de la slice.",
          "Dans <code>main</code>, passez uniquement la tranche centrale <code>&mesures[1..4]</code> à <code>somme_tranche</code>."
        ],
        starterCode: `fn premier_mot(s: &str) -> &str {
    let octets = s.as_bytes();

    for (i, &octet) in octets.iter().enumerate() {
        if octet == b' ' {
            // À compléter : retournez la slice jusqu'à l'indice i
        }
    }

    // À compléter : aucun espace trouvé, retournez toute la slice
    ""
}

fn somme_tranche(valeurs: &[i32]) -> i32 {
    let mut somme = 0;
    // À compléter
    somme
}

fn main() {
    let phrase_tas = String::from("ownership sans compromis");
    let phrase_litterale = "rustacean";

    let m1 = premier_mot(&phrase_tas);
    let m2 = premier_mot(phrase_litterale);

    let mesures = [100, 10, 20, 30, 999];
    // À compléter : passez uniquement les trois valeurs centrales [10, 20, 30]
    let total_centre = somme_tranche(&mesures);

    println!("Mots : '{m1}' et '{m2}'");
    println!("Somme centrale : {total_centre}");
}
`,
        hintsHtml: [
          "Dans la condition <code>if octet == b' '</code>, sortez immédiatement avec <code>return &s[..i];</code> et terminez la fonction par <code>s</code>.",
          "Dans <code>somme_tranche</code>, itérez avec <code>for &v in valeurs { somme += v; }</code>.",
          "La tranche des indices 1, 2 et 3 s'écrit <code>&mesures[1..4]</code>."
        ],
        validate(_code, result) {
          if (!result.success) {
            return { passed: false, message: "Corrigez les erreurs de compilation." };
          }
          if (!/Mots : 'ownership' et 'rustacean'/.test(result.stdout) || !/Somme centrale : 60/.test(result.stdout)) {
            return { passed: false, message: "Sortie attendue : `'ownership' et 'rustacean'` et `Somme centrale : 60`." };
          }
          return {
            passed: true,
            message: "Module 3 terminé. Ownership, Borrowing et Slices maîtrisés."
          };
        }
      }
    ]
  },

  /* ==========================================================================
     MODULE 4 — Structures et Énumérations (The Book, ch. 5 et 6)
     ========================================================================== */
  {
    id: "mod-4",
    number: 4,
    title: "Structures et Énumérations",
    bookRange: "The Book, ch. 5 et 6",
    lessons: [
      {
        id: "4-1",
        code: "4.1",
        title: "Définir et instancier des struct",
        refs: [
          {
            source: "The Book",
            chapter: "Chapitre 5.1 & 5.2 — Defining and Instantiating Structs",
            url: "https://doc.rust-lang.org/book/ch05-01-defining-structs.html"
          },
          {
            source: "Rustlings",
            chapter: "07_structs",
            url: "https://github.com/rust-lang/rustlings/tree/main/exercises/07_structs"
          }
        ],
        contentHtml: `
          <p>Une <code>struct</code> rassemble des champs nommés en un type composite. La mutabilité porte toujours sur l'instance entière (<code>let mut</code>).</p>
          <ul>
            <li><strong>Raccourci d'initialisation :</strong> lorsque variable et champ portent le même nom, écrivez <code>Config { hote, port }</code>.</li>
            <li><strong>Syntaxe de mise à jour :</strong> <code>Config { port: 8443, ..primaire }</code> reprend les champs non précisés (attention : les champs non-<code>Copy</code> sont déplacés).</li>
            <li><strong>Débogage :</strong> l'attribut <code>#[derive(Debug)]</code> autorise l'affichage <code>{:?}</code> et la macro <code>dbg!</code>.</li>
          </ul>
        `,
        exercisePromptHtml: `
          <p>Complétez la structure <code>ServeurConfig</code> et sa fonction de création :</p>
        `,
        goalsHtml: [
          "Ajoutez <code>#[derive(Debug)]</code> au-dessus de <code>struct ServeurConfig</code>.",
          "Dans <code>creer_config</code>, utilisez le raccourci d'initialisation pour <code>hote</code> et <code>port</code> avec <code>tls: true</code> et <code>max_connexions: 256</code>.",
          "Créez <code>secours</code> avec un nouvel <code>hote</code> (<code>\"backup.interne\"</code>), <code>port: 8443</code> et <code>..primaire</code> afin que <code>primaire</code> reste utilisable."
        ],
        starterCode: `struct ServeurConfig {
    hote: String,
    port: u16,
    tls: bool,
    max_connexions: u32,
}

fn creer_config(hote: String, port: u16) -> ServeurConfig {
    // À compléter avec le raccourci d'initialisation
    ServeurConfig {
        hote: String::new(),
        port: 0,
        tls: false,
        max_connexions: 0,
    }
}

fn main() {
    let primaire = creer_config(String::from("api.interne"), 443);

    // À compléter : hote "backup.interne", port 8443 et ..primaire
    let secours = creer_config(String::from("todo"), 0);

    println!("Primaire : {:?}", primaire);
    println!("Secours  : {}:{}, tls={}, max={}", secours.hote, secours.port, secours.tls, secours.max_connexions);
}
`,
        hintsHtml: [
          "L'erreur <code>E0277 (`ServeurConfig` doesn't implement `Debug`)</code> se résout par <code>#[derive(Debug)]</code> juste au-dessus de la <code>struct</code>.",
          "Dans <code>creer_config</code> : <code>ServeurConfig { hote, port, tls: true, max_connexions: 256 }</code>.",
          "Dans <code>secours</code>, comme <code>hote</code> est recréé et que <code>tls</code> et <code>max_connexions</code> sont <code>Copy</code>, <code>..primaire</code> ne déplace pas <code>primaire</code>."
        ],
        validate(code, result) {
          if (!result.success) {
            return { passed: false, message: "Corrigez les diagnostics rustc (pensez à `#[derive(Debug)]`)." };
          }
          const clean = stripComments(code);
          if (!/\.\.\s*primaire/.test(clean)) {
            return { passed: false, message: "Utilisez la syntaxe de mise à jour `..primaire`." };
          }
          if (!/api\.interne/.test(result.stdout) || !/Secours  : backup\.interne:8443, tls=true, max=256/.test(result.stdout)) {
            return { passed: false, message: "Vérifiez les valeurs de `primaire` et `secours`." };
          }
          return {
            passed: true,
            message: "Leçon 4.1 validée. Structures, `#[derive(Debug)]` et syntaxe de mise à jour acquis."
          };
        }
      },

      {
        id: "4-2",
        code: "4.2",
        title: "Blocs impl, méthodes et fonctions associées",
        refs: [
          {
            source: "The Book",
            chapter: "Chapitre 5.3 — Methods",
            url: "https://doc.rust-lang.org/book/ch05-03-method-syntax.html"
          },
          {
            source: "Rust by Example",
            chapter: "§9.1 — Methods",
            url: "https://doc.rust-lang.org/rust-by-example/fn/methods.html"
          }
        ],
        contentHtml: `
          <p>Les méthodes d'un type se définissent dans un bloc <code>impl</code>. Le premier paramètre indique comment l'instance est reçue : <code>&self</code> (emprunt lecture), <code>&mut self</code> (emprunt mutable) ou <code>self</code> (consommation).</p>
          <p>Une fonction dans <code>impl</code> sans paramètre <code>self</code> est une <strong>fonction associée</strong> (appelée via <code>Type::fonction(...)</code>), utilisée notamment pour les constructeurs idiomatiques retournant <code>Self</code>.</p>
        `,
        exercisePromptHtml: `
          <p>Complétez le bloc <code>impl Rectangle</code> inspiré du Chapitre 5.3 de <em>The Book</em> :</p>
        `,
        goalsHtml: [
          "Fonction associée <code>carre(cote: u32) -> Self</code>.",
          "Méthode <code>aire(&self) -> u32</code>.",
          "Méthode <code>peut_contenir(&self, autre: &Rectangle) -> bool</code> (strictement plus large et strictement plus haut).",
          "Méthode <code>agrandir(&mut self, facteur: u32)</code> multipliant largeur et hauteur par <code>facteur</code>."
        ],
        starterCode: `#[derive(Debug)]
struct Rectangle {
    largeur: u32,
    hauteur: u32,
}

impl Rectangle {
    // À compléter : carre, aire, peut_contenir et agrandir
}

fn main() {
    let mut r1 = Rectangle { largeur: 15, hauteur: 10 };
    let r2 = Rectangle::carre(12);

    println!("Avant : aire={}, contient={}", r1.aire(), r1.peut_contenir(&r2));
    r1.agrandir(2);
    println!("Après : aire={}, contient={}", r1.aire(), r1.peut_contenir(&r2));
}
`,
        hintsHtml: [
          "<code>fn carre(cote: u32) -> Self { Self { largeur: cote, hauteur: cote } }</code>.",
          "<code>peut_contenir</code> évalue <code>self.largeur > autre.largeur && self.hauteur > autre.hauteur</code>.",
          "<code>agrandir</code> modifie <code>self.largeur *= facteur;</code> et <code>self.hauteur *= facteur;</code>."
        ],
        validate(_code, result) {
          if (!result.success) {
            return { passed: false, message: "Implémentez les quatre éléments demandés dans `impl Rectangle`." };
          }
          if (!/Avant : aire=150, contient=false/.test(result.stdout) || !/Après : aire=600, contient=true/.test(result.stdout)) {
            return { passed: false, message: "Sortie attendue : avant (150, false) et après (600, true)." };
          }
          return {
            passed: true,
            message: "Leçon 4.2 validée. Méthodes `&self`, `&mut self` et constructeurs associés maîtrisés."
          };
        }
      },

      {
        id: "4-3",
        code: "4.3",
        title: "Énumérations et pattern matching (match, if let)",
        refs: [
          {
            source: "The Book",
            chapter: "Chapitre 6.1, 6.2 & 6.3 — Enums, match, if let and let...else",
            url: "https://doc.rust-lang.org/book/ch06-03-if-let.html"
          },
          {
            source: "Rustlings",
            chapter: "08_enums",
            url: "https://github.com/rust-lang/rustlings/tree/main/exercises/08_enums"
          }
        ],
        contentHtml: `
          <p>En Rust, chaque variante d'un <code>enum</code> peut transporter ses propres données typées (aucune donnée, tuple ou champs nommés). On déstructure l'ensemble des variantes par un <code>match</code> exhaustif, ou l'on cible un seul motif avec <code>if let</code> lorsque les autres cas n'appellent aucune action.</p>
        `,
        exercisePromptHtml: `
          <p>Complétez la méthode <code>Commande::decrire</code> avec <code>match</code> et le filtrage dans <code>main</code> avec <code>if let</code> :</p>
        `,
        goalsHtml: [
          "Dans <code>decrire(&self) -> String</code>, traitez les trois variantes : <code>\"ARRÊT\"</code>, <code>\"ALLER ({x}, {y})\"</code> et <code>\"MESSAGE: {texte}\"</code>.",
          "Dans la boucle de <code>main</code>, utilisez <code>if let Commande::Deplacer { x, y } = cmd</code> pour cumuler <code>x + y</code> dans <code>somme_axes</code>."
        ],
        starterCode: `enum Commande {
    Arret,
    Deplacer { x: i32, y: i32 },
    Diffuser(String),
}

impl Commande {
    fn decrire(&self) -> String {
        // À compléter avec un \`match self\` exhaustif
        String::new()
    }
}

fn main() {
    let file = [
        Commande::Deplacer { x: 10, y: 25 },
        Commande::Diffuser(String::from("Calibration OK")),
        Commande::Deplacer { x: -3, y: 8 },
        Commande::Arret,
    ];

    let mut somme_axes = 0;

    for cmd in &file {
        println!("{}", cmd.decrire());
        // À compléter avec \`if let\` pour cumuler x + y
    }

    println!("Somme des déplacements : {somme_axes}");
}
`,
        hintsHtml: [
          "Utilisez la macro <code>format!</code> pour construire les <code>String</code> retournés dans les bras de <code>match self</code>.",
          "Pour la variante <code>Diffuser</code> : <code>Commande::Diffuser(texte) => format!(\"MESSAGE: {texte}\")</code>.",
          "Dans la boucle : <code>if let Commande::Deplacer { x, y } = cmd { somme_axes += x + y; }</code>."
        ],
        validate(code, result) {
          if (!result.success) {
            return { passed: false, message: "Corrigez les erreurs de compilation." };
          }
          const clean = stripComments(code);
          if (!/\bmatch\b/.test(clean) || !/\bif\s+let\b/.test(clean)) {
            return { passed: false, message: "Employez `match` dans `decrire` et `if let` dans `main`." };
          }
          if (
            !/ALLER \(10, 25\)/.test(result.stdout) ||
            !/MESSAGE: Calibration OK/.test(result.stdout) ||
            !/Somme des déplacements : 40/.test(result.stdout)
          ) {
            return { passed: false, message: "Vérifiez le format des messages et la somme attendue (`40`)." };
          }
          return {
            passed: true,
            message: "Module 4 terminé. Modélisation par `struct`, `enum` et pattern matching acquise."
          };
        }
      }
    ]
  },

  /* ==========================================================================
     MODULE 5 — Gestion d'erreurs et Collections (The Book, ch. 8 et 9)
     ========================================================================== */
  {
    id: "mod-5",
    number: 5,
    title: "Gestion d'erreurs et Collections",
    bookRange: "The Book, ch. 8 et 9",
    lessons: [
      {
        id: "5-1",
        code: "5.1",
        title: "Vecteurs Vec<T> et chaînes UTF-8 String",
        refs: [
          {
            source: "The Book",
            chapter: "Chapitre 8.1 & 8.2 — Vectors / Storing UTF-8 Encoded Text with Strings",
            url: "https://doc.rust-lang.org/book/ch08-01-vectors.html"
          },
          {
            source: "std",
            chapter: "std::vec::Vec & std::string::String",
            url: "https://doc.rust-lang.org/std/vec/struct.Vec.html"
          }
        ],
        contentHtml: `
          <p><code>Vec&lt;T&gt;</code> stocke une liste extensible sur le tas. L'accès <code>v.get(i)</code> renvoie une <code>Option&lt;&T&gt;</code> sûre, tandis que <code>&v[i]</code> provoque un <code>panic!</code> hors bornes. Pour muter les éléments lors d'une itération <code>for x in &mut v</code>, on déréférence avec <code>*x</code>.</p>
          <p><code>String</code> garantit un tampon <strong>UTF-8 valide</strong> : chaque valeur scalaire Unicode occupant de 1 à 4 octets, l'indexation directe <code>s[0]</code> est interdite par <code>rustc</code>. On itère explicitement sur <code>.chars()</code> ou <code>.bytes()</code>.</p>
        `,
        exercisePromptHtml: `
          <p>Complétez la manipulation du vecteur et l'analyse UTF-8 de la chaîne <code>"Sécurité — été"</code> :</p>
        `,
        goalsHtml: [
          "Ajoutez <code>40</code> à <code>releves</code> avec <code>push</code>, puis doublez chaque valeur sur place via <code>for x in &mut releves</code>.",
          "Lisez prudemment l'index <code>10</code> avec <code>.get(10).copied().unwrap_or(-1)</code>.",
          "Calculez le nombre de caractères Unicode (<code>.chars().count()</code>) et le nombre d'octets UTF-8 (<code>.len()</code>) de <code>devise</code>."
        ],
        starterCode: `fn main() {
    let mut releves = vec![10, 20, 30];
    // 1. Ajoutez 40, puis doublez chaque élément sur place

    // 2. Lisez l'index 10 sans paniquer (repli : -1)
    let hors_borne = 0;

    let devise = String::from("Sécurité — été");
    // 3. Comptez les caractères Unicode et les octets UTF-8
    let nb_chars = 0;
    let nb_octets = 0;

    println!("Relevés : {:?} | Index 10 : {hors_borne}", releves);
    println!("'{devise}' -> {nb_chars} chars, {nb_octets} octets");
}
`,
        hintsHtml: [
          "Après <code>releves.push(40);</code>, écrivez <code>for x in &mut releves { *x *= 2; }</code>.",
          "<code>let hors_borne = releves.get(10).copied().unwrap_or(-1);</code>.",
          "Dans <code>\"Sécurité — été\"</code>, les lettres accentuées (2 octets) et le tiret cadratin <code>—</code> (3 octets) font diverger <code>chars().count()</code> (14) et <code>len()</code> (20)."
        ],
        validate(code, result) {
          if (!result.success) {
            return { passed: false, message: "Corrigez les erreurs de compilation." };
          }
          const clean = stripComments(code);
          if (!/\.get\(\s*10\s*\)/.test(clean) || !/\.chars\(\)/.test(clean)) {
            return { passed: false, message: "Employez `.get(10)` et `.chars()`." };
          }
          if (
            !/Relevés : \[20, 40, 60, 80\] \| Index 10 : -1/.test(result.stdout) ||
            !/14 chars, 20 octets/.test(result.stdout)
          ) {
            return { passed: false, message: "Sortie attendue : `[20, 40, 60, 80] | Index 10 : -1` et `14 chars, 20 octets`." };
          }
          return {
            passed: true,
            message: "Leçon 5.1 validée. Vecteurs et représentation UTF-8 de `String` compris."
          };
        }
      },

      {
        id: "5-2",
        code: "5.2",
        title: "Tables associatives HashMap<K, V>",
        refs: [
          {
            source: "The Book",
            chapter: "Chapitre 8.3 — Storing Keys with Associated Values in Hash Maps",
            url: "https://doc.rust-lang.org/book/ch08-03-hash-maps.html"
          },
          {
            source: "std",
            chapter: "std::collections::HashMap",
            url: "https://doc.rust-lang.org/std/collections/struct.HashMap.html"
          }
        ],
        contentHtml: `
          <p><code>HashMap&lt;K, V&gt;</code> s'importe via <code>use std::collections::HashMap;</code>. Pour insérer ou mettre à jour une valeur en un seul parcours, la bibliothèque standard fournit l'API <code>entry</code> :</p>
          <pre><code>let compteur = table.entry(mot).or_insert(0);
*compteur += 1;</code></pre>
        `,
        exercisePromptHtml: `
          <p>Complétez le compteur de fréquences de mots du Chapitre 8.3 de <em>The Book</em> :</p>
        `,
        goalsHtml: [
          "Parcourez <code>texte.split_whitespace()</code> dans <code>compter_mots</code> en utilisant <code>table.entry(mot).or_insert(0)</code>.",
          "Lisez sans risque les fréquences de <code>\"rust\"</code> et <code>\"absent\"</code> dans <code>main</code> avec <code>.get(...).copied().unwrap_or(0)</code>."
        ],
        starterCode: `use std::collections::HashMap;

fn compter_mots(texte: &str) -> HashMap<&str, usize> {
    let mut table = HashMap::new();
    // À compléter avec split_whitespace() et entry(mot).or_insert(0)

    table
}

fn main() {
    let extrait = "rust est rapide et rust est sûr car rust vérifie tout";
    let stats = compter_mots(extrait);

    let nb_rust = 0;
    let nb_absent = 99;

    println!("Occurrences : rust={nb_rust}, absent={nb_absent}");
    println!("Mots distincts : {}", stats.len());
}
`,
        hintsHtml: [
          "Dans la boucle : <code>let c = table.entry(mot).or_insert(0); *c += 1;</code>.",
          "<code>or_insert(0)</code> renvoie une référence mutable <code>&mut usize</code>, d'où le déréférencement <code>*c += 1</code>.",
          "Pour la lecture : <code>stats.get(\"rust\").copied().unwrap_or(0)</code>."
        ],
        validate(code, result) {
          if (!result.success) {
            return { passed: false, message: "Corrigez les erreurs de compilation." };
          }
          const clean = stripComments(code);
          if (!/\.entry\(/.test(clean) || !/\.or_insert\(/.test(clean)) {
            return { passed: false, message: "Utilisez l'API `.entry(...).or_insert(0)`." };
          }
          if (!/Occurrences : rust=3, absent=0/.test(result.stdout) || !/Mots distincts : 9/.test(result.stdout)) {
            return { passed: false, message: "Sortie attendue : `rust=3, absent=0` et `Mots distincts : 9`." };
          }
          return {
            passed: true,
            message: "Leçon 5.2 validée. L'API `HashMap::entry` est en place."
          };
        }
      },

      {
        id: "5-3",
        code: "5.3",
        title: "Option<T> et erreurs irrécupérables avec panic!",
        refs: [
          {
            source: "The Book",
            chapter: "Chapitre 6.1 & 9.1 / 9.3 — Option / panic!",
            url: "https://doc.rust-lang.org/book/ch09-01-unrecoverable-errors-with-panic.html"
          },
          {
            source: "std",
            chapter: "std::option::Option",
            url: "https://doc.rust-lang.org/std/option/enum.Option.html"
          }
        ],
        contentHtml: `
          <p>Rust n'a pas de valeur <code>null</code> : l'absence possible d'une valeur est encodée dans le type <code>Option&lt;T&gt;</code> (<code>Some(T)</code> ou <code>None</code>).</p>
          <p>Appeler <code>.unwrap()</code> sur un <code>None</code> déclenche un <code>panic!</code> qui stoppe le programme. En code de production, on traite explicitement le cas <code>None</code> par <code>match</code>, <code>if let</code> ou <code>unwrap_or</code>.</p>
        `,
        exercisePromptHtml: `
          <p>Exécutez une première fois le programme pour observer le <code>panic!</code> causé par <code>.unwrap()</code>, puis remplacez-le par un traitement sûr :</p>
        `,
        goalsHtml: [
          "Remplacez <code>opt.unwrap()</code> dans <code>formater_resultat</code> par un <code>match opt</code>.",
          "Retournez <code>\"Résultat : {v}\"</code> pour <code>Some(v)</code> et <code>\"Division impossible\"</code> pour <code>None</code>."
        ],
        starterCode: `fn division_entiere(num: i32, den: i32) -> Option<i32> {
    if den == 0 { None } else { Some(num / den) }
}

fn formater_resultat(opt: Option<i32>) -> String {
    // Ce .unwrap() provoque un panic! dès que opt vaut None
    let v = opt.unwrap();
    format!("Résultat : {v}")
}

fn main() {
    println!("{}", formater_resultat(division_entiere(42, 6)));
    println!("{}", formater_resultat(division_entiere(42, 0)));
}
`,
        hintsHtml: [
          "Dans <code>stderr</code>, repérez le message <code>called Option::unwrap() on a None value</code>.",
          "Remplacez le corps de <code>formater_resultat</code> par <code>match opt { Some(v) => format!(\"Résultat : {v}\"), None => String::from(\"Division impossible\") }</code>."
        ],
        validate(code, result) {
          if (!result.success) {
            return { passed: false, message: "Le programme échoue ou panique encore." };
          }
          if (/\.unwrap\(\)/.test(stripComments(code))) {
            return { passed: false, message: "Retirez `.unwrap()` pour éliminer tout risque de `panic!`." };
          }
          if (!/Résultat : 7/.test(result.stdout) || !/Division impossible/.test(result.stdout)) {
            return { passed: false, message: "Sortie attendue : `Résultat : 7` puis `Division impossible`." };
          }
          return {
            passed: true,
            message: "Leçon 5.3 validée. Le traitement de `Option<T>` est désormais sûr."
          };
        }
      },

      {
        id: "5-4",
        code: "5.4",
        title: "Result<T, E> et opérateur de propagation ?",
        refs: [
          {
            source: "The Book",
            chapter: "Chapitre 9.2 — Recoverable Errors with Result",
            url: "https://doc.rust-lang.org/book/ch09-02-recoverable-errors-with-result.html"
          },
          {
            source: "Rust by Example",
            chapter: "§18.4 & §18.4.2 — Result / Introducing ?",
            url: "https://doc.rust-lang.org/rust-by-example/error/result/enter_question_mark.html"
          },
          {
            source: "Rustlings",
            chapter: "13_error_handling",
            url: "https://github.com/rust-lang/rustlings/tree/main/exercises/13_error_handling"
          }
        ],
        contentHtml: `
          <p>Les erreurs récupérables sont représentées par <code>Result&lt;T, E&gt;</code> (<code>Ok(T)</code> ou <code>Err(E)</code>). L'opérateur <code>?</code> extrait la valeur en cas de <code>Ok</code> ou retourne immédiatement l'erreur <code>Err</code> depuis la fonction englobante (en appliquant automatiquement le trait <code>From</code>).</p>
        `,
        exercisePromptHtml: `
          <p>Implémentez l'analyse et la validation d'un port réseau en propageant les erreurs avec <code>Result&lt;u16, String&gt;</code> et <code>?</code> :</p>
        `,
        goalsHtml: [
          "Dans <code>analyser_port</code>, convertissez <code>brut.trim()</code> en <code>u16</code> avec <code>.parse::&lt;u16&gt;().map_err(...)?</code> puis rejetez <code>0</code> avec <code>Err(String::from(\"Le port 0 est interdit\"))</code>.",
          "Dans <code>calculer_port_secours</code>, appelez <code>analyser_port(brut)?</code> et retournez <code>Ok(port + 1)</code>."
        ],
        starterCode: `fn analyser_port(brut: &str) -> Result<u16, String> {
    // À compléter avec .trim().parse::<u16>().map_err(...)? et rejet du port 0
    Err(String::from("À implémenter"))
}

fn calculer_port_secours(brut: &str) -> Result<u16, String> {
    // À compléter en propageant l'erreur via l'opérateur ?
    Err(String::from("À implémenter"))
}

fn main() {
    for entree in [" 8080 ", "0", "abc"] {
        match calculer_port_secours(entree) {
            Ok(secours) => println!("'{entree}' -> Port de secours : {secours}"),
            Err(motif) => println!("'{entree}' -> Erreur : {motif}"),
        }
    }
}
`,
        hintsHtml: [
          "Dans <code>analyser_port</code> : <code>let port = brut.trim().parse::&lt;u16&gt;().map_err(|_| format!(\"'{brut}' invalide\"))?;</code>.",
          "Testez ensuite <code>if port == 0 { return Err(String::from(\"Le port 0 est interdit\")); }</code> puis terminez par <code>Ok(port)</code>.",
          "Dans <code>calculer_port_secours</code> : <code>let p = analyser_port(brut)?; Ok(p + 1)</code>."
        ],
        validate(code, result) {
          if (!result.success) {
            return { passed: false, message: "Corrigez les erreurs de compilation." };
          }
          if (!/\?/.test(stripComments(code))) {
            return { passed: false, message: "Utilisez l'opérateur de propagation `?`." };
          }
          if (
            !/' 8080 ' -> Port de secours : 8081/.test(result.stdout) ||
            !/'0' -> Erreur : Le port 0 est interdit/.test(result.stdout) ||
            !/'abc' -> Erreur :/.test(result.stdout)
          ) {
            return { passed: false, message: "Vérifiez les trois cas (`8081`, erreur port 0, erreur de parsing)." };
          }
          return {
            passed: true,
            message: "Module 5 terminé. Collections standard et gestion d'erreurs idiomatique acquises."
          };
        }
      }
    ]
  },

  /* ==========================================================================
     MODULE 6 — Généricité, Traits, Lifetimes et Tests (The Book, ch. 10 et 11)
     ========================================================================== */
  {
    id: "mod-6",
    number: 6,
    title: "Généricité, Traits, Lifetimes et Tests",
    bookRange: "The Book, ch. 10 et 11",
    lessons: [
      {
        id: "6-1",
        code: "6.1",
        title: "Types génériques et contraintes de traits (<T>)",
        refs: [
          {
            source: "The Book",
            chapter: "Chapitre 10.1 — Generic Data Types",
            url: "https://doc.rust-lang.org/book/ch10-01-syntax.html"
          },
          {
            source: "Rustlings",
            chapter: "14_generics",
            url: "https://github.com/rust-lang/rustlings/tree/main/exercises/14_generics"
          }
        ],
        contentHtml: `
          <p>Les paramètres de type génériques (<code>&lt;T&gt;</code>) sont résolus à la compilation par <em>monomorphisation</em> : ils n'introduisent aucun coût à l'exécution. En revanche, pour appliquer un opérateur tel que <code>&gt;</code> sur <code>T</code>, le compilateur exige une contrainte de trait (<code>T: PartialOrd</code>).</p>
        `,
        exercisePromptHtml: `
          <p>Compilez pour lire le diagnostic <code>E0369</code> sur <code>plus_grand</code>, puis ajoutez la contrainte et complétez <code>Borne::contient</code> :</p>
        `,
        goalsHtml: [
          "Ajoutez la contrainte <code>T: PartialOrd</code> sur <code>fn plus_grand&lt;T: PartialOrd&gt;(liste: &[T]) -> &T</code>.",
          "Implémentez <code>Borne::contient(&self, valeur: &T) -> bool</code>."
        ],
        starterCode: `fn plus_grand<T>(liste: &[T]) -> &T {
    let mut max = &liste[0];
    for item in liste {
        if item > max {
            max = item;
        }
    }
    max
}

struct Borne<T> {
    min: T,
    max: T,
}

impl<T: PartialOrd> Borne<T> {
    fn contient(&self, valeur: &T) -> bool {
        // À compléter
        false
    }
}

fn main() {
    let nombres = [34, 50, 25, 100, 65];
    let lettres = ['a', 'm', 'y', 'b'];

    println!("Max entier : {}", plus_grand(&nombres));
    println!("Max char   : {}", plus_grand(&lettres));

    let plage = Borne { min: -10.5_f64, max: 45.0_f64 };
    println!("20.0 dans la plage : {}", plage.contient(&20.0));
    println!("60.0 dans la plage : {}", plage.contient(&60.0));
}
`,
        hintsHtml: [
          "Lisez la suggestion de <code>rustc</code> : restreignez le paramètre avec <code>T: PartialOrd</code>.",
          "Dans <code>contient</code> : <code>valeur &gt;= &amp;self.min &amp;&amp; valeur &lt;= &amp;self.max</code>."
        ],
        validate(_code, result) {
          if (!result.success) {
            return { passed: false, message: "Ajoutez `T: PartialOrd` et complétez `Borne::contient`." };
          }
          if (
            !/Max entier : 100/.test(result.stdout) ||
            !/Max char   : y/.test(result.stdout) ||
            !/20\.0 dans la plage : true/.test(result.stdout) ||
            !/60\.0 dans la plage : false/.test(result.stdout)
          ) {
            return { passed: false, message: "Vérifiez la sortie attendue (`100`, `y`, `true`, `false`)." };
          }
          return {
            passed: true,
            message: "Leçon 6.1 validée. Généricité et contraintes de traits acquises."
          };
        }
      },

      {
        id: "6-2",
        code: "6.2",
        title: "Définition et implémentation de Trait",
        refs: [
          {
            source: "The Book",
            chapter: "Chapitre 10.2 — Defining Shared Behavior with Traits",
            url: "https://doc.rust-lang.org/book/ch10-02-traits.html"
          },
          {
            source: "Rust by Example",
            chapter: "§16 — Traits",
            url: "https://doc.rust-lang.org/rust-by-example/trait.html"
          },
          {
            source: "Rustlings",
            chapter: "15_traits",
            url: "https://github.com/rust-lang/rustlings/tree/main/exercises/15_traits"
          }
        ],
        contentHtml: `
          <p>Un <code>trait</code> décrit un ensemble de comportements partagés entre plusieurs types et peut fournir des méthodes par défaut s'appuyant sur les méthodes requises. Une fonction accepte tout type conforme grâce au paramètre <code>&impl MonTrait</code>.</p>
        `,
        exercisePromptHtml: `
          <p>Implémentez le trait <code>Diagnostic</code> pour <code>Disque</code> et <code>ServiceHttp</code>, puis écrivez <code>afficher_etat</code> :</p>
        `,
        goalsHtml: [
          "Implémentez <code>Diagnostic</code> pour <code>Disque</code> (<code>est_sain</code> vrai si <code>self.libre_go >= 10</code>).",
          "Implémentez <code>Diagnostic</code> pour <code>ServiceHttp</code> (<code>est_sain</code> vrai si <code>self.latence_ms < 200</code>).",
          "Écrivez <code>fn afficher_etat(cible: &impl Diagnostic)</code> affichant <code>cible.rapport()</code>."
        ],
        starterCode: `trait Diagnostic {
    fn nom(&self) -> &str;
    fn est_sain(&self) -> bool;

    fn rapport(&self) -> String {
        let statut = if self.est_sain() { "SAIN" } else { "ALERTE" };
        format!("[{statut}] {}", self.nom())
    }
}

struct Disque {
    montage: String,
    libre_go: u32,
}

struct ServiceHttp {
    service: String,
    latence_ms: u32,
}

// À compléter : impl Diagnostic for Disque, impl Diagnostic for ServiceHttp,
// et fn afficher_etat(cible: &impl Diagnostic)

fn main() {
    let ssd = Disque { montage: String::from("/data"), libre_go: 42 };
    let api = ServiceHttp { service: String::from("auth-api"), latence_ms: 350 };

    afficher_etat(&ssd);
    afficher_etat(&api);
}
`,
        hintsHtml: [
          "Pour <code>Disque</code> : <code>impl Diagnostic for Disque { fn nom(&self) -> &str { &self.montage } fn est_sain(&self) -> bool { self.libre_go >= 10 } }</code>.",
          "La méthode <code>rapport</code> est fournie par défaut par le trait : il est inutile de la réécrire.",
          "<code>fn afficher_etat(cible: &impl Diagnostic) { println!(\"{}\", cible.rapport()); }</code>."
        ],
        validate(code, result) {
          if (!result.success) {
            return { passed: false, message: "Complétez les deux implémentations et `afficher_etat`." };
          }
          const clean = stripComments(code);
          if (!/impl\s+Diagnostic\s+for\s+Disque/.test(clean) || !/impl\s+Diagnostic\s+for\s+ServiceHttp/.test(clean)) {
            return { passed: false, message: "Implémentez `Diagnostic` pour les deux structures." };
          }
          if (!/\[SAIN\] \/data/.test(result.stdout) || !/\[ALERTE\] auth-api/.test(result.stdout)) {
            return { passed: false, message: "Sortie attendue : `[SAIN] /data` et `[ALERTE] auth-api`." };
          }
          return {
            passed: true,
            message: "Leçon 6.2 validée. Définition, méthodes par défaut et polymorphisme par trait acquis."
          };
        }
      },

      {
        id: "6-3",
        code: "6.3",
        title: "Bases des lifetimes ('a)",
        refs: [
          {
            source: "The Book",
            chapter: "Chapitre 10.3 — Validating References with Lifetimes",
            url: "https://doc.rust-lang.org/book/ch10-03-lifetime-syntax.html"
          },
          {
            source: "Rustlings",
            chapter: "16_lifetimes",
            url: "https://github.com/rust-lang/rustlings/tree/main/exercises/16_lifetimes"
          }
        ],
        contentHtml: `
          <p>Les annotations de durée de vie (<code>'a</code>) ne modifient jamais la durée de vie réelle d'une valeur : elles indiquent au compilateur la relation entre la durée de validité des références en entrée et celle de la référence retournée (ou stockée dans une <code>struct</code>), empêchant toute référence pendouillante.</p>
          <pre><code>fn plus_longue&lt;'a&gt;(x: &amp;'a str, y: &amp;'a str) -&gt; &amp;'a str {
    if x.len() &gt;= y.len() { x } else { y }
}</code></pre>
        `,
        exercisePromptHtml: `
          <p>Compilez pour lire l'erreur <code>E0106: missing lifetime specifier</code> puis annotez la fonction et la structure :</p>
        `,
        goalsHtml: [
          "Annotez <code>plus_longue&lt;'a&gt;(a: &amp;'a str, b: &amp;'a str) -&gt; &amp;'a str</code>.",
          "Annotez <code>struct ExtraitImportant&lt;'a&gt;</code> avec le champ <code>fragment: &amp;'a str</code>."
        ],
        starterCode: `// Erreur E0106 : lifetime manquante
fn plus_longue(a: &str, b: &str) -> &str {
    if a.len() >= b.len() { a } else { b }
}

// Erreur E0106 : une struct contenant une référence doit déclarer sa lifetime
struct ExtraitImportant {
    fragment: &str,
}

fn main() {
    let titre_1 = String::from("Sécurité mémoire");
    let resultat;
    {
        let titre_2 = "Concurrence sans crainte";
        resultat = plus_longue(titre_1.as_str(), titre_2);
        println!("Plus longue : {resultat}");
    }

    let roman = String::from("Appelez-moi Ismaël. Il y a quelques années.");
    let premiere_phrase = roman.split('.').next().unwrap_or("");
    let extrait = ExtraitImportant { fragment: premiere_phrase };
    println!("Extrait : {}", extrait.fragment);
}
`,
        hintsHtml: [
          "Déclarez <code>&lt;'a&gt;</code> après le nom de la fonction et appliquez <code>&amp;'a str</code> aux deux paramètres et au retour.",
          "Faites de même sur la structure : <code>struct ExtraitImportant&lt;'a&gt; { fragment: &amp;'a str }</code>."
        ],
        validate(code, result) {
          if (!result.success) {
            return { passed: false, message: "Ajoutez les annotations `'a` demandées par l'erreur `E0106`." };
          }
          const clean = stripComments(code);
          if (!/fn\s+plus_longue\s*<\s*'a\s*>/.test(clean) || !/struct\s+ExtraitImportant\s*<\s*'a\s*>/.test(clean)) {
            return { passed: false, message: "Annotez `plus_longue<'a>` et `ExtraitImportant<'a>`." };
          }
          if (!/Plus longue : Concurrence sans crainte/.test(result.stdout) || !/Extrait : Appelez-moi Ismaël/.test(result.stdout)) {
            return { passed: false, message: "Vérifiez la sortie standard." };
          }
          return {
            passed: true,
            message: "Leçon 6.3 validée. Les annotations de lifetime `'a` sont comprises."
          };
        }
      },

      {
        id: "6-4",
        code: "6.4",
        title: "Écriture de tests unitaires (#[test])",
        defaultTestsMode: true,
        refs: [
          {
            source: "The Book",
            chapter: "Chapitre 11.1 & 11.3 — How to Write Tests / Test Organization",
            url: "https://doc.rust-lang.org/book/ch11-01-writing-tests.html"
          },
          {
            source: "Rustlings",
            chapter: "17_tests",
            url: "https://github.com/rust-lang/rustlings/tree/main/exercises/17_tests"
          }
        ],
        contentHtml: `
          <p>Les tests unitaires vivent par convention dans un sous-module <code>#[cfg(test)] mod tests</code> au sein du même fichier, importent la portée parente par <code>use super::*;</code> et s'appuient sur les macros <code>assert!</code>, <code>assert_eq!</code> et <code>assert_ne!</code>.</p>
          <blockquote>
            <strong>Exécution des tests :</strong> pour cette leçon, le mode <code>#[test]</code> est sélectionné dans la barre d'éditeur afin de lancer le harnais officiel <code>cargo test</code>.
          </blockquote>
        `,
        exercisePromptHtml: `
          <p>Lancez d'abord les tests pour constater l'échec qui révèle un défaut dans <code>borner_pourcentage</code>, puis :</p>
        `,
        goalsHtml: [
          "Corrigez la borne supérieure de <code>borner_pourcentage</code> (plafonner à <code>100</code> au lieu de <code>99</code>).",
          "Ajoutez une assertion <code>assert_eq!</code> vérifiant le cas négatif (<code>-15</code> donne <code>0</code>) dans <code>test_valeurs_extremes</code>."
        ],
        starterCode: `pub fn borner_pourcentage(valeur: i32) -> u8 {
    // Défaut volontaire : la borne supérieure renvoie 99 au lieu de 100
    if valeur < 0 {
        0
    } else if valeur > 100 {
        99
    } else {
        valeur as u8
    }
}

fn main() {
    println!("Exemple : {}%", borner_pourcentage(120));
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_valeur_nominale() {
        assert_eq!(borner_pourcentage(45), 45);
        assert_eq!(borner_pourcentage(100), 100);
    }

    #[test]
    fn test_valeurs_extremes() {
        // À compléter : ajoutez une assertion pour une valeur négative (ex. -15 -> 0)
        assert_eq!(borner_pourcentage(250), 100);
    }
}
`,
        hintsHtml: [
          "Vérifiez que le mode <code>#[test]</code> est actif dans la barre de l'éditeur puis lisez le rapport <code>left: 99 / right: 100</code>.",
          "Remplacez <code>99</code> par <code>100</code> dans la branche <code>else if valeur > 100</code> et ajoutez <code>assert_eq!(borner_pourcentage(-15), 0);</code>."
        ],
        validate(code, result) {
          if (!result.success) {
            return { passed: false, message: "Un test échoue encore ou le code ne compile pas." };
          }
          if (!/borner_pourcentage\(\s*-/.test(stripComments(code))) {
            return { passed: false, message: "Ajoutez une assertion testant une valeur négative dans `test_valeurs_extremes`." };
          }
          if (!/test result: ok\.\s*2 passed;\s*0 failed/.test(result.stdout)) {
            return { passed: false, message: "Exécutez en mode `#[test]` pour valider `2 passed; 0 failed`." };
          }
          return {
            passed: true,
            message: "Module 6 terminé (`2 passed; 0 failed`). Place au projet CLI final."
          };
        }
      }
    ]
  },

  /* ==========================================================================
     MODULE 7 — Premier vrai projet : Outil CLI minigrep (The Book, ch. 12)
     ========================================================================== */
  {
    id: "mod-7",
    number: 7,
    title: "Projet CLI complet — minigrep",
    bookRange: "The Book, ch. 12",
    lessons: [
      {
        id: "7-1",
        code: "7.1",
        title: "Étape 1/4 — Arguments CLI (std::env) et Config",
        refs: [
          {
            source: "The Book",
            chapter: "Chapitre 12.1 & 12.3 — Accepting Command Line Arguments / Refactoring",
            url: "https://doc.rust-lang.org/book/ch12-01-accepting-command-line-arguments.html"
          },
          {
            source: "std",
            chapter: "std::env::args",
            url: "https://doc.rust-lang.org/std/env/fn.args.html"
          }
        ],
        contentHtml: `
          <p>Dans ce projet final fidèle au Chapitre 12 de <em>The Book</em>, nous construisons étape par étape l'outil CLI <code>minigrep</code>. La première règle architecturale consiste à extraire l'analyse des arguments de <code>std::env::args()</code> dans un constructeur associé <code>Config::build(&[String]) -> Result&lt;Config, &amp;'static str&gt;</code> afin d'éviter tout <code>panic!</code> si l'utilisateur omet un paramètre.</p>
        `,
        exercisePromptHtml: `
          <p>Implémentez <code>Config::build</code> :</p>
        `,
        goalsHtml: [
          "Si <code>args.len() &lt; 3</code>, retournez <code>Err(\"Arguments insuffisants\")</code>.",
          "Sinon, clonez <code>args[1]</code> dans <code>query</code> et <code>args[2]</code> dans <code>file_path</code> et retournez <code>Ok(Config { query, file_path })</code>."
        ],
        starterCode: `use std::env;

#[derive(Debug)]
pub struct Config {
    pub query: String,
    pub file_path: String,
}

impl Config {
    pub fn build(args: &[String]) -> Result<Config, &'static str> {
        // À compléter
        Err("Non implémenté")
    }
}

fn main() {
    let args_reels: Vec<String> = env::args().collect();
    let args = if args_reels.len() > 1 {
        args_reels
    } else {
        vec![
            String::from("minigrep"),
            String::from("rust"),
            String::from("journal.txt"),
        ]
    };

    match Config::build(&args) {
        Ok(cfg) => println!("Config valide -> '{}' dans '{}'", cfg.query, cfg.file_path),
        Err(e) => eprintln!("Erreur CLI : {e}"),
    }

    let incomplets = vec![String::from("minigrep")];
    if let Err(msg) = Config::build(&incomplets) {
        println!("Erreur d'arguments captée : {msg}");
    }
}
`,
        hintsHtml: [
          "<code>args[0]</code> est le chemin de l'exécutable : vérifiez <code>if args.len() &lt; 3 { return Err(\"Arguments insuffisants\"); }</code>.",
          "Extrayez ensuite <code>let query = args[1].clone();</code> et <code>let file_path = args[2].clone();</code> puis <code>Ok(Config { query, file_path })</code>."
        ],
        validate(_code, result) {
          if (!result.success) {
            return { passed: false, message: "Corrigez les erreurs de compilation dans `Config::build`." };
          }
          if (
            !/Config valide -> 'rust' dans 'journal\.txt'/.test(result.stdout) ||
            !/Erreur d'arguments captée :/.test(result.stdout)
          ) {
            return { passed: false, message: "Vérifiez le cas nominal et le cas d'erreur sur tableau incomplet." };
          }
          return {
            passed: true,
            message: "Étape 1/4 du projet validée."
          };
        }
      },

      {
        id: "7-2",
        code: "7.2",
        title: "Étape 2/4 — Lecture de fichier (std::fs) et run()",
        refs: [
          {
            source: "The Book",
            chapter: "Chapitre 12.2 & 12.3 — Reading a File / Returning Errors from run",
            url: "https://doc.rust-lang.org/book/ch12-02-reading-a-file.html"
          },
          {
            source: "std",
            chapter: "std::fs::read_to_string & std::error::Error",
            url: "https://doc.rust-lang.org/std/fs/fn.read_to_string.html"
          }
        ],
        contentHtml: `
          <p>La logique d'entrée/sortie est isolée dans <code>pub fn run(config: Config) -> Result&lt;(), Box&lt;dyn Error&gt;&gt;</code>. Le type trait-objet <code>Box&lt;dyn Error&gt;</code> accepte toute erreur standard propagée par l'opérateur <code>?</code>, notamment celles retournées par <code>std::fs::read_to_string</code>.</p>
        `,
        exercisePromptHtml: `
          <p>Complétez la fonction <code>run</code> pour lire réellement le fichier écrit sur disque :</p>
        `,
        goalsHtml: [
          "Lisez le fichier avec <code>let contenu = fs::read_to_string(&config.file_path)?;</code>.",
          "Affichez <code>Fichier '&lt;chemin&gt;' lu (&lt;nb&gt; lignes)</code> à l'aide de <code>contenu.lines().count()</code>."
        ],
        starterCode: `use std::error::Error;
use std::fs;

pub struct Config {
    pub query: String,
    pub file_path: String,
}

pub fn run(config: Config) -> Result<(), Box<dyn Error>> {
    // À compléter avec fs::read_to_string(&config.file_path)?
    Ok(())
}

fn main() -> Result<(), Box<dyn Error>> {
    let texte = "\
Je ne suis personne ! Qui êtes-vous ?
Êtes-vous personne, vous aussi ?
Alors nous sommes deux — ne le dites pas !
Ils nous banniraient, vous savez.";
    fs::write("poeme.txt", texte)?;

    run(Config {
        query: String::from("personne"),
        file_path: String::from("poeme.txt"),
    })?;

    let err_cfg = Config {
        query: String::from("personne"),
        file_path: String::from("inexistant.txt"),
    };
    if let Err(e) = run(err_cfg) {
        println!("Erreur fichier captée : {e}");
    }

    Ok(())
}
`,
        hintsHtml: [
          "L'opérateur <code>?</code> après <code>fs::read_to_string(&config.file_path)?</code> convertit automatiquement <code>io::Error</code> en <code>Box&lt;dyn Error&gt;</code>.",
          "Calculez <code>let nb = contenu.lines().count();</code> et affichez <code>println!(\"Fichier '{}' lu ({} lignes)\", config.file_path, nb);</code>."
        ],
        validate(code, result) {
          if (!result.success) {
            return { passed: false, message: "Corrigez les erreurs de compilation dans `run`." };
          }
          if (!/fs::read_to_string/.test(stripComments(code))) {
            return { passed: false, message: "Appelez `fs::read_to_string` dans `run`." };
          }
          if (!/Fichier 'poeme\.txt' lu \(4 lignes\)/.test(result.stdout) || !/Erreur fichier captée :/.test(result.stdout)) {
            return { passed: false, message: "Sortie attendue : `Fichier 'poeme.txt' lu (4 lignes)` et gestion du fichier inexistant." };
          }
          return {
            passed: true,
            message: "Étape 2/4 du projet validée."
          };
        }
      },

      {
        id: "7-3",
        code: "7.3",
        title: "Étape 3/4 — Moteur de recherche en TDD (#[test])",
        defaultTestsMode: true,
        refs: [
          {
            source: "The Book",
            chapter: "Chapitre 12.4 — Adding Functionality with Test Driven Development",
            url: "https://doc.rust-lang.org/book/ch12-04-testing-the-librarys-functionality.html"
          }
        ],
        contentHtml: `
          <p>La signature <code>pub fn search&lt;'a&gt;(query: &amp;str, contents: &amp;'a str) -&gt; Vec&lt;&amp;'a str&gt;</code> lie la durée de vie des tranches retournées uniquement à <code>contents</code>, sans allouer de nouveaux <code>String</code> pour chaque ligne correspondante.</p>
        `,
        exercisePromptHtml: `
          <p>En mode <code>#[test]</code>, faites passer les deux tests unitaires en implémentant <code>search</code> et <code>search_case_insensitive</code> :</p>
        `,
        goalsHtml: [
          "Dans <code>search</code>, collectez chaque ligne de <code>contents.lines()</code> contenant <code>query</code>.",
          "Dans <code>search_case_insensitive</code>, comparez en minuscules (<code>to_lowercase()</code>) tout en retournant la tranche originale de <code>contents</code>."
        ],
        starterCode: `pub fn search<'a>(query: &str, contents: &'a str) -> Vec<&'a str> {
    let mut resultats = Vec::new();
    // À compléter
    resultats
}

pub fn search_case_insensitive<'a>(query: &str, contents: &'a str) -> Vec<&'a str> {
    let mut resultats = Vec::new();
    // À compléter
    resultats
}

fn main() {
    println!("Exécutez cette étape en mode #[test].");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn sensible_a_la_casse() {
        let query = "duct";
        let contents = "\
Rust:
safe, fast, productive.
Pick three.
Duct tape.";

        assert_eq!(vec!["safe, fast, productive."], search(query, contents));
    }

    #[test]
    fn insensible_a_la_casse() {
        let query = "rUsT";
        let contents = "\
Rust:
safe, fast, productive.
Pick three.
Trust me.";

        assert_eq!(
            vec!["Rust:", "Trust me."],
            search_case_insensitive(query, contents)
        );
    }
}
`,
        hintsHtml: [
          "Dans <code>search</code> : <code>for line in contents.lines() { if line.contains(query) { resultats.push(line); } }</code>.",
          "Dans <code>search_case_insensitive</code> : calculez <code>let query = query.to_lowercase();</code> avant la boucle, puis testez <code>line.to_lowercase().contains(&amp;query)</code> et poussez <code>line</code> (emprunt de <code>contents</code>)."
        ],
        validate(_code, result) {
          if (!result.success) {
            return { passed: false, message: "Un test échoue ou le code ne compile pas." };
          }
          if (!/test result: ok\.\s*2 passed;\s*0 failed/.test(result.stdout)) {
            return { passed: false, message: "Activez le mode `#[test]` pour valider `2 passed; 0 failed`." };
          }
          return {
            passed: true,
            message: "Étape 3/4 du projet validée (`2 passed; 0 failed`)."
          };
        }
      },

      {
        id: "7-4",
        code: "7.4",
        title: "Étape 4/4 — Assemblage CLI, env::var et stderr",
        allowExportCargo: true,
        refs: [
          {
            source: "The Book",
            chapter: "Chapitre 12.5 & 12.6 — Environment Variables / Standard Error",
            url: "https://doc.rust-lang.org/book/ch12-06-writing-to-stderr-instead-of-stdout.html"
          },
          {
            source: "std",
            chapter: "std::env::var, std::fs::write & std::eprintln!",
            url: "https://doc.rust-lang.org/std/macro.eprintln.html"
          }
        ],
        contentHtml: `
          <p>Cette dernière étape réunit toutes les notions du parcours : lecture des arguments, option d'environnement <code>env::var("IGNORE_CASE").is_ok()</code> (et drapeau <code>--ignore-case</code>), recherche par slices avec lifetimes, écriture des erreurs sur <code>stderr</code> via <code>eprintln!</code> et persistance du rapport sur disque.</p>
          <blockquote>
            Une fois validé, vous pouvez exporter directement <code>Cargo.toml</code> et <code>main.rs</code> pour compiler et exécuter votre outil localement avec <code>cargo run</code> et <code>cargo test</code>.
          </blockquote>
        `,
        exercisePromptHtml: `
          <p>Finalisez la fonction <code>run</code> de votre application CLI <code>minigrep</code> :</p>
        `,
        goalsHtml: [
          "Lisez <code>&config.file_path</code> avec <code>fs::read_to_string(&config.file_path)?</code>.",
          "Sélectionnez <code>search_case_insensitive</code> ou <code>search</code> selon <code>config.ignore_case</code>.",
          "Affichez chaque ligne trouvée sur <code>stdout</code>, persistez <code>resultats.join(\"\\n\")</code> dans <code>\"rapport_recherche.txt\"</code> via <code>fs::write</code>, et retournez <code>Ok(resultats.len())</code>."
        ],
        starterCode: `use std::env;
use std::error::Error;
use std::fs;
use std::process;

pub struct Config {
    pub query: String,
    pub file_path: String,
    pub ignore_case: bool,
}

impl Config {
    pub fn build(args: &[String]) -> Result<Config, &'static str> {
        if args.len() < 3 {
            return Err("Usage : minigrep <requete> <fichier> [--ignore-case]");
        }

        let query = args[1].clone();
        let file_path = args[2].clone();
        let flag_cli = args.get(3).map(|s| s == "--ignore-case").unwrap_or(false);
        let ignore_case = flag_cli || env::var("IGNORE_CASE").is_ok();

        Ok(Config {
            query,
            file_path,
            ignore_case,
        })
    }
}

pub fn search<'a>(query: &str, contents: &'a str) -> Vec<&'a str> {
    let mut results = Vec::new();
    for line in contents.lines() {
        if line.contains(query) {
            results.push(line);
        }
    }
    results
}

pub fn search_case_insensitive<'a>(query: &str, contents: &'a str) -> Vec<&'a str> {
    let query = query.to_lowercase();
    let mut results = Vec::new();
    for line in contents.lines() {
        if line.to_lowercase().contains(&query) {
            results.push(line);
        }
    }
    results
}

pub fn run(config: Config) -> Result<usize, Box<dyn Error>> {
    // À compléter :
    // 1. fs::read_to_string(&config.file_path)?
    // 2. search ou search_case_insensitive selon config.ignore_case
    // 3. println! de chaque ligne trouvée
    // 4. fs::write("rapport_recherche.txt", resultats.join("\\n"))?
    // 5. Ok(resultats.len())
    Ok(0)
}

fn preparer_demo() -> Vec<String> {
    let journal = "\
[INFO] Démarrage du moteur Rust 2024
[WARN] Latence élevée sur le noeud secondaire
[INFO] Vérification du Borrow Checker : OK
[ERROR] Connexion refusée par le service externe
[INFO] rustc a terminé la compilation sans avertissement";
    let _ = fs::write("serveur.log", journal);

    vec![
        String::from("minigrep"),
        String::from("rust"),
        String::from("serveur.log"),
        String::from("--ignore-case"),
    ]
}

fn main() {
    let args_env: Vec<String> = env::args().collect();
    let args = if args_env.len() > 1 { args_env } else { preparer_demo() };

    let config = Config::build(&args).unwrap_or_else(|err| {
        eprintln!("Problème d'arguments : {err}");
        process::exit(1);
    });

    match run(config) {
        Ok(nb) => {
            let rapport = fs::read_to_string("rapport_recherche.txt").unwrap_or_default();
            println!("--- Résumé : {nb} ligne(s) trouvée(s) ({} octets persistés) ---", rapport.len());
        }
        Err(e) => {
            eprintln!("Erreur applicative : {e}");
            process::exit(1);
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn filtre_sensible_et_insensible() {
        let doc = "Rust 2024\nfiable et rapide\nrustc stable";
        assert_eq!(search("rust", doc), vec!["rustc stable"]);
        assert_eq!(search_case_insensitive("rust", doc), vec!["Rust 2024", "rustc stable"]);
    }
}
`,
        hintsHtml: [
          "Lisez d'abord <code>let contents = fs::read_to_string(&config.file_path)?;</code> puis choisissez la recherche avec une expression <code>if config.ignore_case { ... } else { ... }</code>.",
          "Parcourez <code>for ligne in &resultats { println!(\"{ligne}\"); }</code>, écrivez sur disque avec <code>fs::write(\"rapport_recherche.txt\", resultats.join(\"\\n\"))?;</code> et terminez par <code>Ok(resultats.len())</code>."
        ],
        validate(code, result) {
          if (!result.success) {
            return { passed: false, message: "Corrigez les erreurs de compilation dans `run`." };
          }
          const clean = stripComments(code);
          if (!/fs::read_to_string/.test(clean) || !/fs::write\(\s*"rapport_recherche\.txt"/.test(clean)) {
            return { passed: false, message: "Lisez le fichier avec `fs::read_to_string` et écrivez `\"rapport_recherche.txt\"` avec `fs::write`." };
          }
          if (
            !/\[INFO\] Démarrage du moteur Rust 2024/.test(result.stdout) ||
            !/\[INFO\] rustc a terminé la compilation sans avertissement/.test(result.stdout) ||
            !/Résumé : 2 ligne\(s\) trouvée\(s\)/.test(result.stdout)
          ) {
            return { passed: false, message: "Exécutez en mode `main` : deux lignes doivent correspondre à `rust`." };
          }
          return {
            passed: true,
            message: "Parcours complet validé. Votre outil CLI `minigrep` en Rust 2024 est prêt."
          };
        }
      }
    ]
  }
];

export const FLAT_LESSONS: FlatLesson[] = CURRICULUM.flatMap((mod) =>
  mod.lessons.map((lesson) => ({
    ...lesson,
    moduleId: mod.id,
    moduleNumber: mod.number,
    moduleTitle: mod.title,
    moduleBookRange: mod.bookRange
  }))
);
