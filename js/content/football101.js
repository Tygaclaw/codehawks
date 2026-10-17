/* =========================================================
   football101.js: the rules of football in short cards.
   Rules are from the NFL (2026 season). Sources are listed
   in docs/RESEARCH.md.
   ========================================================= */
const Football101 = (() => {
  const fieldSvg = `<svg class="diagram" viewBox="0 0 600 170" role="img" aria-label="Diagram of a football field: two end zones, yard lines every 10 yards, a blue line of scrimmage at the 25 and a yellow line to gain at the 35.">
    <rect x="0" y="0" width="600" height="170" fill="#2f7a3b"/>
    <rect x="0" y="0" width="50" height="170" fill="#002244"/>
    <rect x="550" y="0" width="50" height="170" fill="#4a4f55"/>
    <text x="25" y="88" fill="#fff" font-size="13" font-weight="700" text-anchor="middle" transform="rotate(-90 25 88)">END ZONE</text>
    <text x="575" y="88" fill="#fff" font-size="13" font-weight="700" text-anchor="middle" transform="rotate(90 575 88)">END ZONE</text>
    ${Array.from({ length: 11 }, (_, i) => `<line x1="${50 + i * 50}" y1="0" x2="${50 + i * 50}" y2="170" stroke="#fff" stroke-width="${i === 0 || i === 10 ? 3 : 1.5}" opacity="0.85"/>`).join("")}
    ${[10, 20, 30, 40, 50, 40, 30, 20, 10].map((n, i) => `<text x="${100 + i * 50}" y="160" fill="#fff" font-size="13" font-weight="700" text-anchor="middle" opacity="0.9">${n}</text>`).join("")}
    <line x1="175" y1="0" x2="175" y2="170" stroke="#4da3ff" stroke-width="4"/>
    <line x1="225" y1="0" x2="225" y2="170" stroke="#ffd400" stroke-width="4"/>
    <text x="171" y="20" fill="#fff" font-size="11" text-anchor="end">line of scrimmage</text>
    <text x="229" y="20" fill="#ffd400" font-size="11">line to gain (10 yards)</text>
    <ellipse cx="175" cy="85" rx="9" ry="6" fill="#8a4a1f" stroke="#fff" stroke-width="1"/>
  </svg>`;

  const formationSvg = `<svg class="diagram" viewBox="0 0 600 220" role="img" aria-label="Offense in O's on the left facing defense in X's on the right, Atari Football style.">
    <rect width="600" height="220" fill="#1e5a2a"/>
    <line x1="300" y1="0" x2="300" y2="220" stroke="#4da3ff" stroke-width="3"/>
    ${[["C", 285, 110], ["G", 285, 85], ["G", 285, 135], ["T", 285, 60], ["T", 285, 160], ["TE", 285, 185], ["QB", 255, 110], ["RB", 222, 110], ["WR", 288, 22], ["WR", 280, 205], ["WR", 260, 40]].map(([t, x, y]) => `<g><circle cx="${x}" cy="${y}" r="11" fill="none" stroke="#fff" stroke-width="2.5"/><text x="${x - 16}" y="${y + 4}" fill="#cfe3ff" font-size="10" text-anchor="end">${t}</text></g>`).join("")}
    ${[["DL", 318, 72], ["DL", 318, 98], ["DL", 318, 124], ["DL", 318, 150], ["LB", 350, 85], ["LB", 350, 112], ["LB", 350, 140], ["CB", 330, 22], ["CB", 330, 205], ["S", 420, 70], ["S", 420, 150]].map(([t, x, y]) => `<g stroke="#ffd166" stroke-width="3" stroke-linecap="round"><line x1="${x - 8}" y1="${y - 8}" x2="${x + 8}" y2="${y + 8}"/><line x1="${x + 8}" y1="${y - 8}" x2="${x - 8}" y2="${y + 8}"/></g><text x="${x + 14}" y="${y + 4}" fill="#ffe7a6" font-size="10">${t}</text>`).join("")}
    <text x="150" y="214" fill="#fff" font-size="12" text-anchor="middle">OFFENSE (O)</text>
    <text x="470" y="214" fill="#fff" font-size="12" text-anchor="middle">DEFENSE (X)</text>
  </svg>`;

  const cards = [
    {
      id: "goal", icon: "flag", title: "The goal of the game",
      md: `
        - Two teams of **11 players** each. One team has the ball (the **offense**). The other tries to stop them (the **defense**).
        - The offense tries to move the ball into the other team's [[end zone]] to score a [[touchdown]].
        - The team with more points when time runs out wins.
      `,
      game: "In Gridiron Drive you always play offense. The other team's drives are simulated, like in Retro Bowl.",
    },
    {
      id: "field", icon: "football", title: "The field",
      svg: fieldSvg,
      md: `
        - The field is **100 yards** long between the two [[goal line|goal lines]], plus a **10-yard** [[end zone]] at each end.
        - It is **53⅓ yards** wide.
        - [[yard line|Yard lines]] are marked every 5 yards and numbered every 10. The numbers go up to **50** at [[midfield]], then back down.
        - A ball on "your own 25" is 25 yards from your goal line. A ball on "the opponent's 25" is 25 yards from scoring.
      `,
      code: "You'll write `yardLineLabel()` to turn a number like 75 into \"OPP 25\". [Lesson](#/lesson/c3-yardline)",
    },
    {
      id: "downs", icon: "target", title: "Downs and distance",
      md: `
        - The offense gets **4 tries**, called [[down|downs]], to move the ball **10 yards**.
        - Make it, and you get a [[first down]]: a fresh set of 4 downs.
        - TV shows this as "**3rd and 4**": it's the 3rd down, and 4 more yards are needed.
        - On 4th down, teams usually [[punt]] or kick a [[field goal]]. If they go for it and fail, it's a [[turnover on downs]].
      `,
      code: "You'll code `isFirstDown()` and `nextDown()`. Gridiron Drive uses your versions.",
    },
    {
      id: "scoring", icon: "star", title: "Scoring",
      md: `
        | Play | Points |
        |---|---|
        | Touchdown | 6 |
        | Extra point kick (after a TD) | 1 |
        | Two-point conversion (after a TD) | 2 |
        | Field goal | 3 |
        | Safety (for the defense) | 2 |

        - The extra point is snapped from the **15-yard line**, so it's a **33-yard** kick.
        - A two-point try is one play from the **2-yard line**.
        - Field goal distance = yards to the goal line **+ 17** (10 for the end zone, 7 for the holder's spot).
      `,
      code: "Your first decision-making function is `pointsFor(play)`. [Lesson](#/lesson/c3-points)",
    },
    {
      id: "offense", icon: "user", title: "The players: offense",
      svg: formationSvg,
      md: `
        - [[quarterback|Quarterback (QB)]]: takes the [[snap]], then throws, hands off, or runs.
        - [[running back|Running back (RB)]]: takes handoffs and runs.
        - [[wide receiver|Wide receivers (WR)]]: run [[route|routes]] and catch passes.
        - [[tight end|Tight end (TE)]]: blocks and catches.
        - [[offensive line|Offensive line]]: five blockers, including the [[center]], who protect the QB.
      `,
    },
    {
      id: "defense", icon: "shield", title: "The players: defense",
      md: `
        - [[defensive line|Defensive line]]: rushes the QB and stops runs at the line.
        - [[linebacker|Linebackers]]: tackle runners and cover short passes.
        - [[cornerback|Cornerbacks]]: cover the wide receivers.
        - [[safety|Safeties]]: the last line of defense, covering deep passes.
        - Defenses play [[man coverage]] (guard a player) or [[zone coverage]] (guard an area).
      `,
      code: "In Chapter 8 you'll write the defense's brain: `chase()` and pursuit angles.",
    },
    {
      id: "kicking", icon: "bolt", title: "Kickoffs, punts, and field goals",
      md: `
        - A [[kickoff]] starts each half and follows every score.
        - The NFL uses the [[dynamic kickoff]] (permanent since **2025**). A [[touchback]] now puts the ball on the **35-yard line**.
        - New for **2026**: a team that is behind can try an [[onside kick]] at any time, but must tell the officials first.
        - A [[punt]] on 4th down pushes the other team back.
        - A [[field goal]] is a kick through the [[goalposts]] for 3 points.
      `,
      game: "In Gridiron Drive, your drives start at your own 35 after a touchback, just like the NFL.",
    },
    {
      id: "turnovers", icon: "reset", title: "Turnovers",
      md: `
        - [[interception]]: a defender catches a pass.
        - [[fumble]]: the ball carrier drops the ball and the defense recovers it.
        - [[turnover on downs]]: the offense fails on 4th down.
        - After a turnover, the other team's offense comes on the field.
      `,
    },
    {
      id: "clock", icon: "clock", title: "The clock",
      md: `
        - NFL games have **4 quarters of 15 minutes**, with [[halftime]] after the 2nd quarter.
        - The [[play clock]] gives the offense **40 seconds** to start the next play.
        - The clock stops for an [[incomplete pass]], when a player goes [[out of bounds]], and after scores.
        - The [[two-minute warning]] is an automatic timeout at **2:00** left in each half.
      `,
      game: "CodeHawks borrows the two-minute warning for its focus timer, so time never surprises you.",
    },
    {
      id: "penalties", icon: "flag", title: "Common penalties",
      md: `
        | Penalty | What happened | Yards |
        |---|---|---|
        | False start | Offense moved before the snap | 5 |
        | Offside | Defense crossed the line before the snap | 5 |
        | Delay of game | The play clock hit 0 | 5 |
        | Holding | Illegally grabbing a player | 10 |
        | Pass interference | Blocking a player from catching a pass | Spot of the foul |
        | Roughing the passer | Hitting the QB late or too hard | 15 |

        Arcade games like NFL Blitz skip penalties completely. So does Gridiron Drive.
      `,
    },
    {
      id: "overtime", icon: "clock", title: "Overtime",
      md: `
        - If the score is tied, the game goes to [[overtime]].
        - Since **2025**, both teams get the ball once in regular-season overtime (unless the defense scores first). After that, the next score wins.
        - Regular-season overtime is **10 minutes**. If it's still tied, the game ends in a tie. Playoff games keep going until someone wins.
      `,
      game: "Gridiron Drive's overtime gives both teams a possession too.",
    },
    {
      id: "arcade", icon: "gamepad", title: "How arcade football is different",
      md: `
        Old arcade games kept football fast and simple. Gridiron Drive borrows their ideas:
        - **7 players per side** (NFL Blitz), not 11.
        - **4 plays** to pick from: 2 runs, 2 passes (Tecmo Bowl).
        - **Mash a button** to break tackles (Tecmo Bowl), and a **turbo** button (NFL Blitz).
        - **Short games** and a scrolling field (Atari Football, 10-Yard Fight).
        - **Simulated opponent drives**, so you always have the ball (Retro Bowl).
      `,
    },
  ];

  return { cards };
})();
