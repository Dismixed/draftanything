# Locked In: first 21 lists (draft)

**Date:** 2026-11-17
**Status:** Drafted from memory; every value needs a fact-check before it goes into `lib/locked-in/bank.ts`. Rows marked **⚠** are the ones most likely to be argued with: a disputed date, a value that depends on how you measure it, or two values close enough that the order could flip.

> **TODO (2026-12-03): fact-check the lists.** Only list 1 (Landmarks) is live; it repeats every day, reshuffled. `LIVE_LISTS` in `lib/locked-in/daily-service.ts` controls how many lists from the top of the bank are in play. Check each list (⚠ rows first), fix any values in `lib/locked-in/bank.ts`, then raise `LIVE_LISTS`. Landmarks itself is live unchecked, so check it first.
>
> Checked: none yet.

How to read this:
- Lists run in this order, one a day, from launch day. Day 22 starts again at list 1.
- Slot 1 is always the low end of the list (oldest, smallest, fewest, slowest). The game shuffles the items each day, so the order they're written in here doesn't matter.
- Every list has ten items with ten different values, so there are no ties.
- Mix: 12 lists are years and 9 are sizes, counts, lengths or speeds. They alternate where possible, so the same kind of list doesn't come up two days running.

---

## 1. Landmarks, by the year they opened
Oldest → Newest · format: year

| Item | Value | Note |
|---|---|---|
| Brooklyn Bridge | 1883 | |
| Statue of Liberty | 1886 | Dedicated |
| Eiffel Tower | 1889 | |
| Empire State Building | 1931 | |
| Golden Gate Bridge | 1937 | |
| Space Needle | 1962 | |
| Sydney Opera House | 1973 | |
| CN Tower | 1976 | |
| Louvre Pyramid | 1989 | |
| Burj Khalifa | 2010 | |

Source: each landmark's Wikipedia article.

## 2. Worlds, by diameter
Smallest → Largest · format: km

| Item | Value | Note |
|---|---|---|
| Pluto | 2,376 | |
| The Moon | 3,475 | |
| Mercury | 4,879 | |
| Mars | 6,792 | |
| Venus | 12,104 | |
| Earth | 12,756 | |
| Neptune | 49,528 | |
| Uranus | 51,118 | |
| Saturn | 120,536 | |
| Jupiter | 142,984 | |

Source: NASA Planetary Fact Sheet (equatorial diameter).

## 3. Films, by the year they came out
Oldest → Newest · format: year

| Item | Value | Note |
|---|---|---|
| Casablanca | 1942 | |
| Psycho | 1960 | |
| The Godfather | 1972 | |
| Star Wars | 1977 | |
| E.T. | 1982 | |
| Jurassic Park | 1993 | |
| Titanic | 1997 | |
| The Dark Knight | 2008 | |
| Frozen | 2013 | |
| Barbie | 2023 | |

Source: each film's Wikipedia article (first release).

## 4. Counts, by how many
Fewest → Most · format: number

| Item | Value | Note |
|---|---|---|
| Soccer team on the pitch | 11 | |
| US states | 50 | |
| Cards in a deck | 52 | Without jokers |
| Squares on a chessboard | 64 | |
| Keys on a piano | 88 | |
| Original Pokémon | 151 | |
| UN member states | 193 | |
| Bones in an adult | 206 | |
| Days in a leap year | 366 | |
| Minutes in a day | 1,440 | |

Source: general reference; UN membership from un.org.

## 5. Companies, by the year they were founded
Oldest → Newest · format: year

| Item | Value | Note |
|---|---|---|
| Nintendo | 1889 | Founded as a playing-card maker |
| Ford | 1903 | |
| Disney | 1923 | |
| Lego | 1932 | ⚠ The name Lego came in 1934 |
| Toyota | 1937 | ⚠ The car company; the parent firm is older |
| IKEA | 1943 | |
| Microsoft | 1975 | |
| Amazon | 1994 | |
| Google | 1998 | |
| Facebook | 2004 | |

Source: each company's Wikipedia article.

## 6. Mountains, by height
Lowest → Highest · format: m

| Item | Value | Note |
|---|---|---|
| Ben Nevis | 1,345 | |
| Mount Kosciuszko | 2,228 | |
| Mount Fuji | 3,776 | |
| Matterhorn | 4,478 | |
| Mont Blanc | 4,806 | ⚠ Re-measured often; 4,805 to 4,808 |
| Kilimanjaro | 5,895 | |
| Denali | 6,190 | |
| Aconcagua | 6,961 | |
| K2 | 8,611 | |
| Everest | 8,849 | 2020 survey |

Source: each mountain's Wikipedia article.

## 7. Songs, by the year they came out
Oldest → Newest · format: year

| Item | Value | Note |
|---|---|---|
| Like a Rolling Stone | 1965 | Bob Dylan |
| Hey Jude | 1968 | The Beatles |
| Bohemian Rhapsody | 1975 | Queen |
| Billie Jean | 1983 | Michael Jackson |
| Smells Like Teen Spirit | 1991 | Nirvana |
| Wonderwall | 1995 | Oasis |
| Crazy in Love | 2003 | Beyoncé |
| Rolling in the Deep | 2010 | Adele |
| Uptown Funk | 2014 | Mark Ronson ft. Bruno Mars |
| Blinding Lights | 2019 | The Weeknd |

Source: each single's Wikipedia article. The artist is shown under the name if the row has room.

## 8. Playing areas, by length
Shortest → Longest · format: m

| Item | Value | Note |
|---|---|---|
| Table tennis table | 2.74 | |
| Badminton court | 13.4 | |
| Volleyball court | 18 | |
| Cricket pitch | 20.12 | Stumps to stumps |
| Tennis court | 23.77 | |
| Basketball court | 28 | FIBA |
| Olympic pool | 50 | |
| Ice hockey rink | 61 | NHL |
| American football field | 109.7 | Including both end zones |
| Running track (one lap) | 400 | Inside lane |

Source: each sport's rulebook (ITTF, BWF, FIVB, MCC, ITF, FIBA, World Aquatics, NHL, NFL, World Athletics). Every one is a fixed regulation size, unlike ball weights, which are allowed ranges. Soccer pitches are left out because their length is a range too.

## 9. Firsts, by the year they happened
Oldest → Newest · format: year

| Item | Value | Note |
|---|---|---|
| Transatlantic radio | 1901 | Marconi |
| Powered flight | 1903 | Wright brothers |
| TV demonstration | 1926 | John Logie Baird |
| Moon landing | 1969 | |
| Email sent | 1971 | Ray Tomlinson |
| Barcode scanned | 1974 | |
| Test-tube baby | 1978 | |
| Website | 1991 | |
| Text message | 1992 | |
| Black hole photo | 2019 | |

Source: each event's Wikipedia article.

## 10. Countries, by population
Fewest people → Most people · format: millions

| Item | Value | Note |
|---|---|---|
| Iceland | 0.4 | |
| New Zealand | 5.2 | |
| Australia | 26.6 | |
| Canada | 39.3 | |
| Spain | 47.5 | |
| United Kingdom | 68.4 | |
| Germany | 84.5 | |
| Japan | 124.5 | |
| Brazil | 216.4 | |
| India | 1,428.6 | |

Source: UN World Population Prospects (2023 estimates). ⚠ All values change every year; only the order needs to hold.

## 11. Video games, by the year they came out
Oldest → Newest · format: year

| Item | Value | Note |
|---|---|---|
| Pong | 1972 | |
| Space Invaders | 1978 | |
| Pac-Man | 1980 | |
| Super Mario Bros. | 1985 | |
| Pokémon Red & Green | 1996 | Japan release |
| Halo | 2001 | |
| Wii Sports | 2006 | |
| Grand Theft Auto V | 2013 | |
| Fortnite | 2017 | |
| Elden Ring | 2022 | |

Source: each game's Wikipedia article (first release anywhere).

## 12. Tall structures, by height
Shortest → Tallest · format: m

| Item | Value | Note |
|---|---|---|
| Leaning Tower of Pisa | 56 | |
| Statue of Liberty | 93 | Ground to torch |
| Big Ben's tower | 96 | ⚠ Very close to the Statue of Liberty |
| Great Pyramid of Giza | 139 | Today; it was about 147 when built |
| Eiffel Tower | 330 | |
| Empire State Building | 443 | ⚠ To the tip; 381 to the roof |
| Petronas Towers | 452 | |
| Taipei 101 | 508 | |
| One World Trade Center | 541 | |
| Burj Khalifa | 828 | |

Source: each structure's Wikipedia article.

## 13. Books, by the year they came out
Oldest → Newest · format: year

| Item | Value | Note |
|---|---|---|
| Pride and Prejudice | 1813 | |
| Frankenstein | 1818 | |
| Moby-Dick | 1851 | |
| Alice in Wonderland | 1865 | |
| Dracula | 1897 | |
| The Great Gatsby | 1925 | |
| Nineteen Eighty-Four | 1949 | |
| To Kill a Mockingbird | 1960 | |
| Harry Potter (book one) | 1997 | |
| The Hunger Games | 2008 | |

Source: each book's Wikipedia article (first edition).

## 14. Speeds, by top speed
Slowest → Fastest · format: km/h

| Item | Value | Note |
|---|---|---|
| Garden snail | 0.05 | ⚠ Roughly 0.03 to 0.05 |
| Usain Bolt | 44.7 | Peak, 2009 world record race |
| Cheetah | 112 | ⚠ Often given as 100 to 120 |
| Shinkansen | 320 | Fastest in passenger service |
| Peregrine falcon | 389 | Diving |
| Airliner at cruise | 900 | ⚠ Varies by plane |
| Speed of sound | 1,235 | Sea level, 20 °C |
| Concorde at cruise | 2,180 | |
| Space station in orbit | 27,600 | |
| Earth around the Sun | 107,000 | |

Source: each item's Wikipedia article.

## 15. People, by the year they were born
Born first → Born last · format: year

| Item | Value | Note |
|---|---|---|
| William Shakespeare | 1564 | |
| Isaac Newton | 1643 | ⚠ 1642 in the old calendar England used then |
| Mozart | 1756 | |
| Napoleon | 1769 | |
| Abraham Lincoln | 1809 | |
| Marie Curie | 1867 | |
| Albert Einstein | 1879 | |
| Frida Kahlo | 1907 | |
| Martin Luther King Jr. | 1929 | |
| Barack Obama | 1961 | |

Source: each person's Wikipedia article.

## 16. Animals, by weight
Lightest → Heaviest · format: mass (shown as g, kg or t)

| Item | Value (kg) | Shown as | Note |
|---|---|---|---|
| Honeybee | 0.0001 | 0.1 g | |
| House mouse | 0.02 | 20 g | |
| Rabbit | 2 | 2 kg | Wild European rabbit |
| House cat | 4.5 | 4.5 kg | |
| Gray wolf | 40 | 40 kg | |
| Lion | 190 | 190 kg | Adult male |
| Polar bear | 450 | 450 kg | Adult male |
| Giraffe | 1,200 | 1.2 t | Adult male |
| African elephant | 6,000 | 6 t | |
| Blue whale | 150,000 | 150 t | |

Source: each animal's Wikipedia article. Each animal is at least twice as heavy as the one before, so normal variation between individuals can't swap two neighbours (the old list had giraffe vs hippo and cat vs chicken, which could).

## 17. TV shows, by the year they first aired
Oldest → Newest · format: year

| Item | Value | Note |
|---|---|---|
| I Love Lucy | 1951 | |
| Star Trek | 1966 | |
| Sesame Street | 1969 | |
| The Simpsons | 1989 | As its own series |
| Friends | 1994 | |
| The Sopranos | 1999 | |
| The Office (US) | 2005 | |
| Breaking Bad | 2008 | |
| Game of Thrones | 2011 | |
| Squid Game | 2021 | |

Source: each show's Wikipedia article.

## 18. Apple products, by the year they came out
Oldest → Newest · format: year

| Item | Value | Note |
|---|---|---|
| Apple II | 1977 | |
| Macintosh | 1984 | |
| Newton MessagePad | 1993 | |
| iMac | 1998 | |
| iPod | 2001 | |
| iPhone | 2007 | |
| iPad | 2010 | |
| Apple Watch | 2015 | ⚠ Announced 2014, on sale 2015 |
| AirPods | 2016 | |
| Apple Vision Pro | 2024 | |

Source: Apple newsroom; each product's Wikipedia article.

## 19. Countries, by area
Smallest → Largest · format: km²

| Item | Value | Note |
|---|---|---|
| Vatican City | 0.49 | |
| Monaco | 2 | |
| Malta | 316 | |
| Singapore | 735 | Grows with land reclamation |
| Jamaica | 10,991 | |
| Ireland | 70,273 | |
| United Kingdom | 242,495 | |
| Japan | 377,975 | |
| Australia | 7,692,024 | |
| Russia | 17,098,246 | |

Source: CIA World Factbook, or each country's Wikipedia article.

## 20. Space missions, by year
Oldest → Newest · format: year

| Item | Value | Note |
|---|---|---|
| Sputnik 1 | 1957 | |
| First human in space | 1961 | Yuri Gagarin |
| Apollo 11 | 1969 | |
| Voyager 1 launch | 1977 | |
| Space Shuttle debut | 1981 | First flight |
| Hubble launch | 1990 | |
| First ISS module | 1998 | |
| Curiosity lands on Mars | 2012 | |
| SpaceX's first crew | 2020 | |
| James Webb launch | 2021 | |

Source: NASA; each mission's Wikipedia article.

## 21. Toys, by the year they came out
Oldest → Newest · format: year

| Item | Value | Note |
|---|---|---|
| Monopoly | 1935 | Parker Brothers edition |
| Slinky | 1945 | |
| Play-Doh | 1956 | As a toy |
| Barbie | 1959 | |
| Etch A Sketch | 1960 | |
| G.I. Joe | 1964 | |
| Hungry Hungry Hippos | 1978 | ⚠ Check |
| Beanie Babies | 1993 | |
| Tamagotchi | 1996 | |
| Furby | 1998 | |

Source: each toy's Wikipedia article.

---

## Lists I considered and left out

- **Rivers by length:** the longest are disputed (Nile or Amazon), and lengths vary a lot by source.
- **Foods by calories:** values depend on preparation, and several cluster too close.
- **Inventions by year:** many have more than one fair date (patent, first demo, first sale), which is why "Firsts" above names the event instead.
