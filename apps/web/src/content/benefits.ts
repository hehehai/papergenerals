/**
 * /benefits-of-chess 下棋对孩子的好处 (第四批 C, project threads/51.md): the
 * studies the page cites (each checked against its published abstract —
 * record in project threads/51-files/sources.md) and the two 「试一试」
 * puzzles, borrowed from the checkmate pages (their single answers are
 * tested there). Words: benefits-of-chess.content.ts.
 */
import { CHESS_MATES } from "./checkmates/chess";
import { XIANGQI_MATES } from "./checkmates/xiangqi";

export interface Study {
  /** Anchor in the sources list (`#sala-gobet-2016`), cited in the text. */
  id: string;
  /** As cited: "Sala & Gobet (2016)". */
  cite: string;
  /** The reference, APA-like (authors, year, title, journal, volume, pages). */
  reference: string;
  doi: string;
}

/** In alphabetical order of the first author (the page's sources list). */
export const STUDIES: Study[] = [
  {
    id: "aciego-2012",
    cite: "Aciego et al. (2012)",
    reference:
      "Aciego, R., García, L. & Betancort, M. (2012). The benefits of chess for the intellectual and social-emotional enrichment in schoolchildren. The Spanish Journal of Psychology, 15(2), 551–559.",
    doi: "10.5209/rev_SJOP.2012.v15.n2.38866",
  },
  {
    id: "burgoyne-2016",
    cite: "Burgoyne et al. (2016)",
    reference:
      "Burgoyne, A. P., Sala, G., Gobet, F., Macnamara, B. N., Campitelli, G. & Hambrick, D. Z. (2016). The relationship between cognitive ability and chess skill: A comprehensive meta-analysis. Intelligence, 59, 72–83.",
    doi: "10.1016/j.intell.2016.08.002",
  },
  {
    id: "gobet-sala-2023",
    cite: "Gobet & Sala (2023)",
    reference:
      "Gobet, F. & Sala, G. (2023). Cognitive training: A field in search of a phenomenon. Perspectives on Psychological Science, 18(1), 125–141.",
    doi: "10.1177/17456916221091830",
  },
  {
    id: "jerrim-2018",
    cite: "Jerrim et al. (2018)",
    reference:
      "Jerrim, J., Macmillan, L., Micklewright, J., Sawtell, M. & Wiggins, M. (2018). Does teaching children how to play cognitively demanding games improve their educational attainment? Evidence from a randomized controlled trial of chess instruction in England. Journal of Human Resources, 53(4), 993–1021.",
    doi: "10.3368/jhr.53.4.0516-7952r",
  },
  {
    id: "lillo-crespo-2019",
    cite: "Lillo-Crespo et al. (2019)",
    reference:
      "Lillo-Crespo, M., Forner-Ruiz, M., Riquelme-Galindo, J., Ruiz-Fernández, D. & García-Sanjuan, S. (2019). Chess practice as a protective factor in dementia. International Journal of Environmental Research and Public Health, 16(12), 2116.",
    doi: "10.3390/ijerph16122116",
  },
  {
    id: "rosholm-2017",
    cite: "Rosholm et al. (2017)",
    reference:
      "Rosholm, M., Mikkelsen, M. B. & Gumede, K. (2017). Your move: The effect of chess on mathematics test scores. PLoS ONE, 12(5), e0177257.",
    doi: "10.1371/journal.pone.0177257",
  },
  {
    id: "sala-gobet-2016",
    cite: "Sala & Gobet (2016)",
    reference:
      "Sala, G. & Gobet, F. (2016). Do the benefits of chess instruction transfer to academic and cognitive skills? A meta-analysis. Educational Research Review, 18, 46–57.",
    doi: "10.1016/j.edurev.2016.02.002",
  },
  {
    id: "sala-gobet-2017",
    cite: "Sala & Gobet (2017)",
    reference:
      "Sala, G. & Gobet, F. (2017). Does far transfer exist? Negative evidence from chess, music, and working memory training. Current Directions in Psychological Science, 26(6), 515–520.",
    doi: "10.1177/0963721417712760",
  },
  {
    id: "sala-2019",
    cite: "Sala et al. (2019)",
    reference:
      "Sala, G., Aksayli, N. D., Tatlidil, K. S., Tatsumi, T., Gondo, Y. & Gobet, F. (2019). Near and far transfer in cognitive training: A second-order meta-analysis. Collabra: Psychology, 5(1), 18.",
    doi: "10.1525/collabra.203",
  },
  {
    id: "sala-foley-gobet-2017",
    cite: "Sala, Foley & Gobet (2017)",
    reference:
      "Sala, G., Foley, J. P. & Gobet, F. (2017). The effects of chess instruction on pupils' cognitive and academic skills: State of the art and theoretical challenges. Frontiers in Psychology, 8, 238.",
    doi: "10.3389/fpsyg.2017.00238",
  },
  {
    id: "trinchero-sala-2016",
    cite: "Trinchero & Sala (2016)",
    reference:
      "Trinchero, R. & Sala, G. (2016). Chess training and mathematical problem-solving: The role of teaching heuristics in transfer of learning. Eurasia Journal of Mathematics, Science and Technology Education, 12(3), 655–668.",
    doi: "10.12973/eurasia.2016.1255a",
  },
  {
    id: "verghese-2003",
    cite: "Verghese et al. (2003)",
    reference:
      "Verghese, J., Lipton, R. B., Katz, M. J., Hall, C. B., Derby, C. A., Kuslansky, G., Ambrose, A. F., Sliwinski, M. & Buschke, H. (2003). Leisure activities and the risk of dementia in the elderly. New England Journal of Medicine, 348(25), 2508–2516.",
    doi: "10.1056/NEJMoa022252",
  },
];

export const doiUrl = (doi: string) => `https://doi.org/${doi}`;

/** The two first puzzles to do together (one per game), by pattern id. */
export const BENEFITS_CHESS_PUZZLE = "queen-kiss-mate";
export const BENEFITS_XIANGQI_PUZZLE = "ma-hou-pao";

export const benefitsChessMate = () =>
  CHESS_MATES.find((m) => m.id === BENEFITS_CHESS_PUZZLE)!;
export const benefitsXiangqiMate = () =>
  XIANGQI_MATES.find((m) => m.id === BENEFITS_XIANGQI_PUZZLE)!;
