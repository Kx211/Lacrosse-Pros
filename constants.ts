
import { Team } from './types';

export const TEAMS: Team[] = [
  {
    id: 'outlaws',
    name: 'Denver Outlaws',
    conference: 'Western',
    ranking: 1,
    description: 'The high-altitude powerhouse dominating the Western front with explosive transition play.',
    color: '#002D62',
    secondaryColor: '#E87722',
    ratings: { offense: 94, defense: 88, goalie: 85 },
    logo: 'https://img.premierlacrosseleague.com/Teams/2024/Logo/2024_outlaws_primary_color.png'
  },
  {
    id: 'atlas',
    name: 'New York Atlas',
    conference: 'Eastern',
    ranking: 2,
    description: 'Size and strength define the Bulls of the East, featuring a relentless heavy-hitting offense.',
    color: '#6AB7E9',
    secondaryColor: '#1B365D',
    ratings: { offense: 92, defense: 84, goalie: 82 },
    logo: 'https://www.usalacrosse.com/sites/default/files/2024-05/2024_atlas_primary_color.png'
  },
  {
    id: 'redwoods',
    name: 'California Redwoods',
    conference: 'Western',
    ranking: 3,
    description: 'Defensive dominance from the woods of the West, known for their physical and disciplined style.',
    color: '#00482B',
    secondaryColor: '#FFCD00',
    ratings: { offense: 84, defense: 95, goalie: 89 },
    logo: 'https://www.usalacrosse.com/sites/default/files/2024-05/2024_redwoods_primary_color.png'
  },
  {
    id: 'chaos',
    name: 'Carolina Chaos',
    conference: 'Western',
    ranking: 4,
    description: 'Strategic brilliance and defensive tenacity make the Chaos a perennial postseason threat.',
    color: '#C8102E',
    secondaryColor: '#000000',
    ratings: { offense: 86, defense: 92, goalie: 88 },
    logo: 'https://img.premierlacrosseleague.com/Teams/2024/Logo/2024_chaos_primary_color.png'
  },
  {
    id: 'whipsnakes',
    name: 'Maryland Whipsnakes',
    conference: 'Eastern',
    ranking: 5,
    description: 'A legacy of championships and grit, the Whipsnakes thrive in high-pressure defensive battles.',
    color: '#E31837',
    secondaryColor: '#000000',
    ratings: { offense: 85, defense: 90, goalie: 92 },
    logo: 'https://img.premierlacrosseleague.com/Teams/2024/Logo/2024_whipsnakes_primary_color.png'
  },
  {
    id: 'waterdogs',
    name: 'Philadelphia Waterdogs',
    conference: 'Eastern',
    ranking: 6,
    description: 'Gritty, relentless, and always dangerous, the Waterdogs play with a chip on their shoulder.',
    color: '#412D5E',
    secondaryColor: '#97D700',
    ratings: { offense: 88, defense: 86, goalie: 85 },
    logo: 'https://www.phillyburbs.com/gcdn/authoring/authoring-images/2023/11/15/NBCC/71591341007-cot-waterdogs-01.png'
  },
  {
    id: 'cannons',
    name: 'Boston Cannons',
    conference: 'Eastern',
    ranking: 7,
    description: 'Explosive offensive firepower from the North, capable of scoring from anywhere on the field.',
    color: '#003DA5',
    secondaryColor: '#C8102E',
    ratings: { offense: 91, defense: 82, goalie: 80 },
    logo: 'https://www.usalacrosse.com/sites/default/files/2024-05/2024_cannons_primary_color.png'
  },
  {
    id: 'archers',
    name: 'Utah Archers',
    conference: 'Western',
    ranking: 8,
    description: 'Precision shooting and tactical mastery define the Archers’ high-IQ approach to the game.',
    color: '#003366',
    secondaryColor: '#FF6720',
    ratings: { offense: 90, defense: 85, goalie: 91 },
    logo: 'https://img.premierlacrosseleague.com/Teams/2024/Logo/2024_archers_primary_color.png'
  },
  {
    id: 'alpha-devs',
    name: 'Alpha Dev Squad',
    conference: 'Alpha',
    ranking: 0,
    description: 'EXCLUSIVE ACCESS: The ultimate development unit. Perfect ratings across all categories for elite testing performance.',
    color: '#A855F7',
    secondaryColor: '#FACC15',
    ratings: { offense: 99, defense: 99, goalie: 99 },
    logo: 'https://static.vecteezy.com/system/resources/thumbnails/002/206/015/small/developer-working-icon-free-vector.jpg'
  }
];

export const FIELD_WIDTH = 60;
export const FIELD_LENGTH = 110;
export const GOAL_WIDTH = 6;
export const GOAL_HEIGHT = 6;
export const CREASE_RADIUS = 9;
export const PLAYER_HEIGHT = 1.8;
export const SPRINT_SPEED = 0.55;
export const WALK_SPEED = 0.3;
export const AI_SPEED = 0.22;
export const AI_DEFENSE_SPEED = 0.32;
export const GOALIE_SAVE_RADIUS = 2.5;

export const BALL_RADIUS = 0.15;
export const GRAVITY = 0.015;
export const AIR_DRAG = 0.985;
export const BOUNCE_RESTITUTION = 0.65;
export const GROUND_FRICTION = 0.92;

export const AI_CHECK_DISTANCE = 3.5;
export const AI_CHECK_FORCE = 0.8;
export const AI_CHECK_COOLDOWN = 1500;
export const AI_SHOOT_RANGE = 22;
export const AI_SEPARATION_DISTANCE = 2.5;
