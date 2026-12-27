import { Story } from '../types';
import { CLASSIC_STORIES } from './classics';
import { STORIES_EN_CA } from './storiesEnCa';
import { STORIES_PT_BR } from './storiesPtBr';

export const BUILTIN_STORIES: Story[] = [
  ...CLASSIC_STORIES,
  ...STORIES_EN_CA,
  ...STORIES_PT_BR,
];
